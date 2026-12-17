import { useState } from 'react';
import { api } from '../api';

export default function AuthPage({ onAuthSuccess }) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data =
        mode === 'register'
          ? await api.register({ name, email, password })
          : await api.login({ email, password });

      localStorage.setItem('token', data.token);
      localStorage.setItem(
        'user',
        JSON.stringify({ userId: data.userId, name: data.name, email: data.email })
      );
      onAuthSuccess({ userId: data.userId, name: data.name, email: data.email });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-layout">
      <div className="auth-hero">
        <span className="hero-badge">System Overview</span>
        <h1>
          Personal
          <br />
          Expense Tracker
        </h1>
        <p>
          A simple system for recording money, understanding spending, and making more informed
          financial decisions.
        </p>

        <div className="hero-preview">
          <div className="hero-preview-label">MONTHLY OVERVIEW</div>
          <div className="hero-preview-amount">UGX 1,250,000</div>
          <div className="hero-preview-sub">Available balance</div>
          <div className="hero-bars">
            <span style={{ height: '42%', background: '#14b8a6' }} />
            <span style={{ height: '74%', background: '#3b82f6' }} />
            <span style={{ height: '52%', background: '#f59e0b' }} />
            <span style={{ height: '95%', background: '#14b8a6' }} />
            <span style={{ height: '62%', background: '#3b82f6' }} />
          </div>
        </div>
      </div>

      <div className="auth-panel">
        <div className="auth-card">
          <h2>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h2>
          <p className="auth-subtitle">
            {mode === 'login'
              ? 'Sign in to view your balance and transactions.'
              : 'Start tracking your income and expenses in seconds.'}
          </p>

          <div className="auth-tabs">
            <button
              type="button"
              className={mode === 'login' ? 'active' : ''}
              onClick={() => {
                setMode('login');
                setError('');
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              className={mode === 'register' ? 'active' : ''}
              onClick={() => {
                setMode('register');
                setError('');
              }}
            >
              Register
            </button>
          </div>

          {error && <div className="error-banner">{error}</div>}

          <form onSubmit={handleSubmit}>
            {mode === 'register' && (
              <div className="form-group">
                <label htmlFor="name">Full Name</label>
                <input
                  id="name"
                  type="text"
                  placeholder="e.g. Sarah Namono"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            )}

            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={6}
                required
              />
            </div>

            <button className="btn-primary" type="submit" disabled={loading}>
              {loading
                ? 'Please wait...'
                : mode === 'login'
                  ? 'Sign In'
                  : 'Create Account'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
