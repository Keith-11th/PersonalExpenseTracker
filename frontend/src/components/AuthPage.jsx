import { useState } from 'react';
import { Eye, EyeOff, Lock, Mail, ShieldCheck, TrendingUp, User } from 'lucide-react';
import { api } from '../api';

export default function AuthPage({ onAuthSuccess }) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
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

  function switchMode(nextMode) {
    setMode(nextMode);
    setError('');
  }

  return (
    <div className="auth-stage">
      <div className="auth-stage-overlay" />

      <div className="auth-center">
        <div className="auth-brand">
          <div className="auth-logo-mark">
            <TrendingUp size={26} />
          </div>
          <h1>Personal Expense Tracker</h1>
          <p>Clarity over your income, budgets, and daily spending.</p>
        </div>

        <div className="auth-card">
          <div className="auth-card-accent" />

          <div className="auth-card-header">
            <span className="auth-pill-tag">
              {mode === 'login' ? 'Member Sign In' : 'New Account'}
            </span>
            <h2>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h2>
            <p className="auth-subtitle">
              {mode === 'login'
                ? 'Enter your credentials to open your dashboard.'
                : 'Start tracking your income, expenses, and budgets.'}
            </p>
          </div>

          <div className="auth-card-body">
            {error && <div className="error-banner">{error}</div>}

            <form onSubmit={handleSubmit}>
              {mode === 'register' && (
                <div className="form-group">
                  <label htmlFor="name">Full Name</label>
                  <div className="input-with-icon">
                    <User size={16} className="input-icon" />
                    <input
                      id="name"
                      type="text"
                      placeholder="e.g. Keith Mugisha"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>
                </div>
              )}

              <div className="form-group">
                <label htmlFor="email">Email Address</label>
                <div className="input-with-icon">
                  <Mail size={16} className="input-icon" />
                  <input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="password">Password</label>
                <div className="input-with-icon has-toggle">
                  <Lock size={16} className="input-icon" />
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="At least 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    minLength={6}
                    required
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    title={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              <button className="btn-primary auth-submit" type="submit" disabled={loading}>
                {loading
                  ? 'Please wait...'
                  : mode === 'login'
                    ? 'Sign In'
                    : 'Create Account'}
              </button>
            </form>

            <div className="auth-switch">
              {mode === 'login' ? (
                <>
                  New here?{' '}
                  <button type="button" onClick={() => switchMode('register')}>
                    Create an account
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{' '}
                  <button type="button" onClick={() => switchMode('login')}>
                    Sign in
                  </button>
                </>
              )}
            </div>

            <div className="auth-trust">
              <ShieldCheck size={15} />
              <span>Protected with BCrypt encryption &amp; private session tokens</span>
            </div>
          </div>
        </div>

        <div className="auth-pills">
          <span>UGX Balance Tracking</span>
          <span>•</span>
          <span>Monthly Budgets</span>
          <span>•</span>
          <span>Spending Analytics</span>
        </div>
      </div>
    </div>
  );
}
