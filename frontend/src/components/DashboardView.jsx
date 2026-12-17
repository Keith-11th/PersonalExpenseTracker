import { AlertTriangle, PlusCircle } from 'lucide-react';
import { formatUGX } from '../utils/format';

export default function DashboardView({
  month,
  onMonthChange,
  summary,
  recentTransactions,
  budgets,
  onGoToTransactions,
  onGoToBudgets,
}) {
  const totalExpenses = Number(summary?.totalExpenses || 0);
  const categories = summary?.expensesByCategory || [];
  const trend = summary?.monthlyTrend || [];
  const alertBudgets = (budgets || []).filter((b) => b.status !== 'OK');

  const maxTrendValue = Math.max(
    1,
    ...trend.flatMap((pt) => [Number(pt.income || 0), Number(pt.expenses || 0)])
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Monthly Overview</h1>
          <p>Your income, spending, and available balance at a glance.</p>
        </div>
        <div className="header-controls">
          <input
            className="month-input"
            type="month"
            value={month}
            onChange={(e) => onMonthChange(e.target.value)}
          />
          <button
            className="btn-primary"
            style={{ width: 'auto', display: 'flex', alignItems: 'center', gap: 6 }}
            onClick={onGoToTransactions}
          >
            <PlusCircle size={16} />
            Record Transaction
          </button>
        </div>
      </div>

      {alertBudgets.length > 0 && (
        <div className="alert-strip" onClick={onGoToBudgets}>
          <AlertTriangle size={18} />
          <span>
            <strong>Budget Alert:</strong>{' '}
            {alertBudgets
              .map(
                (b) =>
                  `${b.categoryName} (${b.percentUsed}% ${
                    b.status === 'EXCEEDED' ? '— over limit' : 'used'
                  })`
              )
              .join(' • ')}
          </span>
        </div>
      )}

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Available Balance</div>
          <div className="stat-value">{formatUGX(summary?.balance)}</div>
          <div className="stat-sub">Income minus expenses for {month}</div>
        </div>

        <div className="stat-card income">
          <div className="stat-label">Total Income</div>
          <div className="stat-value" style={{ color: '#2563eb' }}>
            {formatUGX(summary?.totalIncome)}
          </div>
          <div className="stat-sub">Money received this month</div>
        </div>

        <div className="stat-card expense">
          <div className="stat-label">Total Expenses</div>
          <div className="stat-value" style={{ color: '#dc2626' }}>
            {formatUGX(summary?.totalExpenses)}
          </div>
          <div className="stat-sub">{summary?.transactionCount || 0} total transactions</div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 22 }}>
        <div className="section-title">
          <span>6-Month Income vs. Expenses</span>
          <div className="chart-legend">
            <span>
              <i style={{ background: '#3b82f6' }} /> Income
            </span>
            <span>
              <i style={{ background: '#ef4444' }} /> Expenses
            </span>
          </div>
        </div>
        <div className="trend-chart">
          {trend.map((pt) => {
            const incPct = Math.round((Number(pt.income || 0) / maxTrendValue) * 100);
            const expPct = Math.round((Number(pt.expenses || 0) / maxTrendValue) * 100);
            return (
              <div className="trend-col" key={pt.month}>
                <div className="trend-bars">
                  <div
                    className="trend-bar income"
                    style={{ height: `${Math.max(incPct, Number(pt.income) > 0 ? 6 : 2)}%` }}
                    title={`Income: ${formatUGX(pt.income)}`}
                  />
                  <div
                    className="trend-bar expense"
                    style={{ height: `${Math.max(expPct, Number(pt.expenses) > 0 ? 6 : 2)}%` }}
                    title={`Expenses: ${formatUGX(pt.expenses)}`}
                  />
                </div>
                <span className="trend-label">{pt.month}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="two-col">
        <div className="card">
          <div className="section-title">Spending by Category</div>
          {categories.length === 0 ? (
            <div className="empty-state">No expenses recorded for {month} yet.</div>
          ) : (
            <div className="breakdown-list">
              {categories.map((cat) => {
                const pct =
                  totalExpenses > 0 ? Math.round((Number(cat.total) / totalExpenses) * 100) : 0;
                return (
                  <div key={cat.categoryName}>
                    <div className="breakdown-row-top">
                      <strong>{cat.categoryName}</strong>
                      <span>
                        {formatUGX(cat.total)} ({pct}%)
                      </span>
                    </div>
                    <div className="progress-track">
                      <div className="progress-fill" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="card">
          <div className="section-title">
            <span>Recent Transactions</span>
            <button className="btn-secondary" onClick={onGoToTransactions}>
              View All
            </button>
          </div>
          {recentTransactions.length === 0 ? (
            <div className="empty-state">
              No transactions yet. Click <strong>Record Transaction</strong> to add your first one.
            </div>
          ) : (
            <table className="tx-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Category</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                {recentTransactions.slice(0, 6).map((tx) => (
                  <tr key={tx.id}>
                    <td>{tx.transactionDate}</td>
                    <td>
                      <div>
                        <strong>{tx.categoryName}</strong>
                      </div>
                      {tx.note && (
                        <div style={{ fontSize: 12, color: '#64748b' }}>{tx.note}</div>
                      )}
                    </td>
                    <td className={tx.type === 'INCOME' ? 'amount-income' : 'amount-expense'}>
                      {tx.type === 'INCOME' ? '+' : '-'} {formatUGX(tx.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
