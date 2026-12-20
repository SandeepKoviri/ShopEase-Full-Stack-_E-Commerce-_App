import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function AuthPage() {
  const { user, login, register } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ full_name: '', email: '', password: '' });
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (mode === 'login') {
        const loggedIn = await login(form.email, form.password);
        addToast(`Welcome back, ${loggedIn.full_name}!`);
      } else {
        const created = await register(form.full_name, form.email, form.password);
        addToast(`Account created for ${created.full_name}!`);
      }
      navigate('/');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page-section">
      <div className="container">
        <div className="card" style={{ maxWidth: 460, margin: '0 auto', padding: 30 }}>
          <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
            <button
              type="button"
              className={`btn btn-sm ${mode === 'login' ? 'btn-primary' : 'btn-outline'}`}
              style={{ flex: 1 }}
              onClick={() => setMode('login')}
            >
              Sign In
            </button>
            <button
              type="button"
              className={`btn btn-sm ${mode === 'register' ? 'btn-primary' : 'btn-outline'}`}
              style={{ flex: 1 }}
              onClick={() => setMode('register')}
            >
              Create Account
            </button>
          </div>

          <h1 className="display-title" style={{ fontSize: '2.2rem', margin: '0 0 8px' }}>
            {mode === 'login' ? 'Welcome Back' : 'Join ShopEase'}
          </h1>
          <p style={{ margin: '0 0 22px', color: 'var(--ink-muted)', fontSize: '0.9rem' }}>
            {mode === 'login'
              ? 'Access your saved bag, order history, and express checkout.'
              : 'Create a customer account protected with bcrypt and JWT.'}
          </p>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {mode === 'register' && (
              <div className="field">
                <label htmlFor="full_name">Full Name</label>
                <input
                  id="full_name"
                  className="input"
                  required
                  minLength={2}
                  value={form.full_name}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                />
              </div>
            )}

            <div className="field">
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                className="input"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>

            <div className="field">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                className="input"
                required
                minLength={8}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
              {mode === 'register' && (
                <small style={{ color: 'var(--ink-subtle)', fontSize: '0.78rem' }}>
                  Min 8 chars with uppercase, lowercase, digit, and special character.
                </small>
              )}
            </div>

            <button type="submit" className="btn btn-primary" style={{ marginTop: 6 }} disabled={submitting}>
              {submitting ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <div
            style={{
              marginTop: 22,
              padding: 14,
              borderRadius: 'var(--radius-sm)',
              background: 'var(--bg-sand)',
              fontSize: '0.82rem',
              color: 'var(--ink-muted)',
              display: 'flex',
              gap: 10,
              alignItems: 'flex-start',
            }}
          >
            <ShieldCheck size={17} color="var(--primary)" style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong>Demo Customer:</strong> alex@shopease.com / ShopEase@2026!
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
