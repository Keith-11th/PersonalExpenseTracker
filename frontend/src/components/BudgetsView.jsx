import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Trash2 } from 'lucide-react';
import { api } from '../api';
import { formatUGX } from '../utils/format';

export default function BudgetsView({
  month,
  onMonthChange,
  budgets,
  categories,
  onDataChanged,
}) {
  const [categoryId, setCategoryId] = useState('');
  const [limitAmount, setLimitAmount] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const expenseCategories = categories.filter((c) => c.type === 'EXPENSE');

  async function handleSave(e) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await api.saveBudget({
        categoryId: Number(categoryId),
        period: month,
        limitAmount: Number(limitAmount),
      });
      setCategoryId('');
      setLimitAmount('');
      await onDataChanged();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Remove this monthly budget?')) return;
    try {
      await api.deleteBudget(id);
      await onDataChanged();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Monthly Budgets</h1>
          <p>Set spending limits per category and get alerts before you overspend.</p>
        </div>
        <input
          className="month-input"
          type="month"
          value={month}
          onChange={(e) => onMonthChange(e.target.value)}
        />
      </div>

      <div className="card" style={{ marginBottom: 22 }}>
        <div className="section-title">Set or Update a Budget ({month})</div>
        {error && <div className="error-banner">{error}</div>}
        <form className="inline-form" onSubmit={handleSave}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Expense Category</label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              required
            >
              <option value="">Choose a category...</option>
              {expenseCategories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Monthly Limit (UGX)</label>
            <input
              type="number"
              min="1"
              step="any"
              placeholder="e.g. 200000"
              value={limitAmount}
              onChange={(e) => setLimitAmount(e.target.value)}
              required
            />
          </div>

          <button className="btn-primary" type="submit" disabled={saving}>
            {saving ? 'Saving...' : 'Save Budget'}
          </button>
        </form>
      </div>

      {budgets.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            No budgets set for {month} yet. Add one above to start tracking your spending plan.
          </div>
        </div>
      ) : (
        <div className="budgets-grid">
          {budgets.map((b) => {
            const barWidth = Math.min(b.percentUsed, 100);
            const barClass =
              b.status === 'EXCEEDED'
                ? 'progress-fill danger'
                : b.status === 'WARNING'
                  ? 'progress-fill warn'
                  : 'progress-fill';

            return (
              <div className="card" key={b.id}>
                <div className="section-title" style={{ marginBottom: 10 }}>
                  <span>{b.categoryName}</span>
                  <button
                    className="icon-btn danger"
                    title="Delete budget"
                    onClick={() => handleDelete(b.id)}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>

                <div className="breakdown-row-top">
                  <span>
                    Spent: <strong>{formatUGX(b.spentAmount)}</strong>
                  </span>
                  <span>Limit: {formatUGX(b.limitAmount)}</span>
                </div>

                <div className="progress-track" style={{ marginBottom: 12 }}>
                  <div className={barClass} style={{ width: `${barWidth}%` }} />
                </div>

                <div className={`budget-status ${b.status.toLowerCase()}`}>
                  {b.status === 'EXCEEDED' ? (
                    <>
                      <AlertTriangle size={15} />
                      Over budget by {formatUGX(Math.abs(Number(b.remainingAmount)))} (
                      {b.percentUsed}%)
                    </>
                  ) : b.status === 'WARNING' ? (
                    <>
                      <AlertTriangle size={15} />
                      Near limit — {formatUGX(b.remainingAmount)} left ({b.percentUsed}%)
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={15} />
                      On track — {formatUGX(b.remainingAmount)} left ({b.percentUsed}%)
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
