import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { api } from '../api';

export default function CategoriesView({ categories, onDataChanged }) {
  const [name, setName] = useState('');
  const [type, setType] = useState('EXPENSE');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleAdd(e) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await api.createCategory({ name, type });
      setName('');
      await onDataChanged();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this category? Past transactions will remain safe.')) return;
    try {
      await api.deleteCategory(id);
      await onDataChanged();
    } catch (err) {
      setError(err.message);
    }
  }

  const expenseCategories = categories.filter((c) => c.type === 'EXPENSE');
  const incomeCategories = categories.filter((c) => c.type === 'INCOME');

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Categories</h1>
          <p>Organise your income and expenses into meaningful groups.</p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 22 }}>
        <div className="section-title">Create New Category</div>
        {error && <div className="error-banner">{error}</div>}
        <form className="inline-form" onSubmit={handleAdd}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Category Name</label>
            <input
              type="text"
              placeholder="e.g. Healthcare, Savings, Bonus"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Type</label>
            <select value={type} onChange={(e) => setType(e.target.value)}>
              <option value="EXPENSE">Expense</option>
              <option value="INCOME">Income</option>
            </select>
          </div>
          <button className="btn-primary" type="submit" disabled={saving}>
            {saving ? 'Adding...' : 'Add Category'}
          </button>
        </form>
      </div>

      <div className="two-col">
        <div className="card">
          <div className="section-title">Expense Categories ({expenseCategories.length})</div>
          <div className="category-list">
            {expenseCategories.map((cat) => (
              <div className="category-item" key={cat.id}>
                <span>{cat.name}</span>
                <button
                  className="icon-btn danger"
                  title="Delete"
                  onClick={() => handleDelete(cat.id)}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="section-title">Income Categories ({incomeCategories.length})</div>
          <div className="category-list">
            {incomeCategories.map((cat) => (
              <div className="category-item" key={cat.id}>
                <span>{cat.name}</span>
                <button
                  className="icon-btn danger"
                  title="Delete"
                  onClick={() => handleDelete(cat.id)}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
