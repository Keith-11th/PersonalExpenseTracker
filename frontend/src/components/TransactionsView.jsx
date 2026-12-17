import { useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { api } from '../api';
import { formatUGX, getTodayDate } from '../utils/format';

export default function TransactionsView({
  month,
  onMonthChange,
  transactions,
  categories,
  onDataChanged,
}) {
  const [editingId, setEditingId] = useState(null);
  const [type, setType] = useState('EXPENSE');
  const [amount, setAmount] = useState('');
  const [transactionDate, setTransactionDate] = useState(getTodayDate());
  const [categoryId, setCategoryId] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  // Filters
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterCategory, setFilterCategory] = useState('');

  const matchingCategories = categories.filter((c) => c.type === type);

  function resetForm() {
    setEditingId(null);
    setType('EXPENSE');
    setAmount('');
    setTransactionDate(getTodayDate());
    setCategoryId('');
    setNote('');
    setError('');
  }

  function startEdit(tx) {
    setEditingId(tx.id);
    setType(tx.type);
    setAmount(String(tx.amount));
    setTransactionDate(tx.transactionDate);
    setCategoryId(tx.categoryId ? String(tx.categoryId) : '');
    setNote(tx.note || '');
    setError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSaving(true);

    const payload = {
      type,
      amount: Number(amount),
      transactionDate,
      categoryId: categoryId ? Number(categoryId) : null,
      note,
    };

    try {
      if (editingId) {
        await api.updateTransaction(editingId, payload);
      } else {
        await api.createTransaction(payload);
      }
      resetForm();
      await onDataChanged();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this transaction?')) return;
    try {
      await api.deleteTransaction(id);
      await onDataChanged();
    } catch (err) {
      setError(err.message);
    }
  }

  const filtered = transactions.filter((tx) => {
    if (filterType && tx.type !== filterType) return false;
    if (filterCategory && String(tx.categoryId) !== filterCategory) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      const hitNote = (tx.note || '').toLowerCase().includes(q);
      const hitCat = (tx.categoryName || '').toLowerCase().includes(q);
      if (!hitNote && !hitCat) return false;
    }
    return true;
  });

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Transactions</h1>
          <p>Record, edit, filter, and review your income and expenses.</p>
        </div>
        <input
          className="month-input"
          type="month"
          value={month}
          onChange={(e) => onMonthChange(e.target.value)}
        />
      </div>

      <div className="card" style={{ marginBottom: 22 }}>
        <div className="section-title">
          <span>{editingId ? 'Edit Transaction' : 'Add New Transaction'}</span>
          {editingId && (
            <button className="btn-secondary" onClick={resetForm}>
              Cancel Edit
            </button>
          )}
        </div>

        {error && <div className="error-banner">{error}</div>}

        <form className="inline-form" onSubmit={handleSubmit}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Type</label>
            <select
              value={type}
              onChange={(e) => {
                setType(e.target.value);
                setCategoryId('');
              }}
            >
              <option value="EXPENSE">Expense</option>
              <option value="INCOME">Income</option>
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Amount (UGX)</label>
            <input
              type="number"
              min="1"
              step="any"
              placeholder="e.g. 15000"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Category</label>
            <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
              <option value="">Uncategorised</option>
              {matchingCategories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Date</label>
            <input
              type="date"
              value={transactionDate}
              onChange={(e) => setTransactionDate(e.target.value)}
              required
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Note (Optional)</label>
            <input
              type="text"
              placeholder="e.g. Boda to town"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>

          <button className="btn-primary" type="submit" disabled={saving}>
            {saving ? 'Saving...' : editingId ? 'Update' : 'Save'}
          </button>
        </form>
      </div>

      <div className="card">
        <div className="filter-bar">
          <input
            type="text"
            placeholder="Search by note or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select value={filterType} onChange={(e) => setFilterType(e.target.value)}>
            <option value="">All Types</option>
            <option value="EXPENSE">Expenses Only</option>
            <option value="INCOME">Income Only</option>
          </select>
          <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}>
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        {filtered.length === 0 ? (
          <div className="empty-state">No transactions match your selection for {month}.</div>
        ) : (
          <table className="tx-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Category</th>
                <th>Note</th>
                <th>Amount</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((tx) => (
                <tr key={tx.id}>
                  <td>{tx.transactionDate}</td>
                  <td>
                    <span className={`badge ${tx.type === 'INCOME' ? 'income' : 'expense'}`}>
                      {tx.type}
                    </span>
                  </td>
                  <td>{tx.categoryName}</td>
                  <td style={{ color: '#64748b' }}>{tx.note || '—'}</td>
                  <td className={tx.type === 'INCOME' ? 'amount-income' : 'amount-expense'}>
                    {tx.type === 'INCOME' ? '+' : '-'} {formatUGX(tx.amount)}
                  </td>
                  <td>
                    <div className="icon-actions">
                      <button
                        className="icon-btn"
                        title="Edit"
                        onClick={() => startEdit(tx)}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        className="icon-btn danger"
                        title="Delete"
                        onClick={() => handleDelete(tx.id)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
