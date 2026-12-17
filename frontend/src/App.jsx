import { useCallback, useEffect, useState } from 'react';
import {
  LayoutDashboard,
  ListOrdered,
  LogOut,
  PiggyBank,
  Tags,
  TrendingUp,
} from 'lucide-react';
import { api } from './api';
import { getCurrentMonth } from './utils/format';
import AuthPage from './components/AuthPage';
import DashboardView from './components/DashboardView';
import TransactionsView from './components/TransactionsView';
import CategoriesView from './components/CategoriesView';
import BudgetsView from './components/BudgetsView';

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });

  const [activeTab, setActiveTab] = useState('dashboard');
  const [month, setMonth] = useState(getCurrentMonth());
  const [summary, setSummary] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [budgets, setBudgets] = useState([]);

  const loadAllData = useCallback(async () => {
    if (!user) return;
    try {
      const [sumData, txData, catData, budgetData] = await Promise.all([
        api.getSummary(month),
        api.getTransactions({ month }),
        api.getCategories(),
        api.getBudgets(month),
      ]);
      setSummary(sumData);
      setTransactions(txData);
      setCategories(catData);
      setBudgets(budgetData);
    } catch (err) {
      console.error('Failed to load data:', err);
    }
  }, [user, month]);

  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  }

  if (!user) {
    return <AuthPage onAuthSuccess={setUser} />;
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-top">
          <div className="brand">
            <span className="brand-icon">
              <TrendingUp size={18} />
            </span>
            <span>Expense Tracker</span>
          </div>

          <nav className="nav-links">
            <button
              className={`nav-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => setActiveTab('dashboard')}
            >
              <LayoutDashboard size={18} />
              Dashboard
            </button>
            <button
              className={`nav-btn ${activeTab === 'transactions' ? 'active' : ''}`}
              onClick={() => setActiveTab('transactions')}
            >
              <ListOrdered size={18} />
              Transactions
            </button>
            <button
              className={`nav-btn ${activeTab === 'budgets' ? 'active' : ''}`}
              onClick={() => setActiveTab('budgets')}
            >
              <PiggyBank size={18} />
              Budgets
            </button>
            <button
              className={`nav-btn ${activeTab === 'categories' ? 'active' : ''}`}
              onClick={() => setActiveTab('categories')}
            >
              <Tags size={18} />
              Categories
            </button>
          </nav>
        </div>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-avatar">
              {user.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="sidebar-user-info">
              <strong>{user.name}</strong>
              <span>{user.email}</span>
            </div>
          </div>
          <button className="logout-btn" onClick={handleLogout}>
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </aside>

      <main className="main-content">
        {activeTab === 'dashboard' && (
          <DashboardView
            month={month}
            onMonthChange={setMonth}
            summary={summary}
            recentTransactions={transactions}
            budgets={budgets}
            onGoToTransactions={() => setActiveTab('transactions')}
            onGoToBudgets={() => setActiveTab('budgets')}
          />
        )}

        {activeTab === 'transactions' && (
          <TransactionsView
            month={month}
            onMonthChange={setMonth}
            transactions={transactions}
            categories={categories}
            onDataChanged={loadAllData}
          />
        )}

        {activeTab === 'budgets' && (
          <BudgetsView
            month={month}
            onMonthChange={setMonth}
            budgets={budgets}
            categories={categories}
            onDataChanged={loadAllData}
          />
        )}

        {activeTab === 'categories' && (
          <CategoriesView categories={categories} onDataChanged={loadAllData} />
        )}
      </main>
    </div>
  );
}
