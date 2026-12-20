import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { MailCheck, ShieldCheck } from 'lucide-react';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function AuthPage() {
  const { user, login, register } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ full_name: '', email: '', password: '' });
  const [submitting, setSubmitting] = useState(false);
  const [pendingActivation, setPendingActivation] = useState(null);
  const [needsVerificationEmail, setNeedsVerificationEmail] = useState('');

  if (user) return <Navigate to="/" replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setNeedsVerificationEmail('');
    try {
      if (mode === 'login') {
        const loggedIn = await login(form.email, form.password);
        addToast(`Welcome back, ${loggedIn.full_name}!`);
        navigate('/');
      } else {
        const res = await register(form.full_name, form.email, form.password);
        setPendingActivation({
          email: res.user.email,
          message: res.message,
          previewUrl: res.verification_preview_url,
        });
        addToast('Account created! Please check your email to activate.');
      }
    } catch (err) {
      if (err.message.toLowerCase().includes('verify your email')) {
        setNeedsVerificationEmail(form.email);
      }
      addToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async (targetEmail) => {
    try {
      const res = await apiRequest('/auth/resend-verification', {
        method: 'POST',
        body: JSON.stringify({ email: targetEmail }),
      });
      setPendingActivation({
        email: targetEmail,
        message: res.message,
        previewUrl: res.preview_url,
      });
      addToast(res.message);
    } catch (err) {
      addToast(err.message, 'error');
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
              onClick={() => {
                setMode('login');
                setPendingActivation(null);
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              className={`btn btn-sm ${mode === 'register' ? 'btn-primary' : 'btn-outline'}`}
              style={{ flex: 1 }}
              onClick={() => {
                setMode('register');
                setNeedsVerificationEmail('');
              }}
            >
              Create Account
            </button>
          </div>

          {pendingActivation ? (
            <div style={{ textAlign: 'center', padding: '12px 0' }}>
              <MailCheck size={42} color="var(--primary)" style={{ margin: '0 auto 12px' }} />
              <h2 className="display-title" style={{ fontSize: '2rem', margin: '0 0 8px' }}>
                Verify Your Email
              </h2>
              <p style={{ color: 'var(--ink-muted)', fontSize: '0.92rem', margin: '0 0 18px' }}>
                {pendingActivation.message} ({pendingActivation.email})
              </p>
              {pendingActivation.previewUrl && (
                <div
                  style={{
                    marginBottom: 18,
                    padding: 12,
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--bg-sand)',
                    fontSize: '0.84rem',
                  }}
                >
                  <strong>Dev Activation Link:</strong>{' '}
                  <a
                    href={pendingActivation.previewUrl}
                    style={{ color: 'var(--primary)', fontWeight: 700, textDecoration: 'underline' }}
                  >
                    Activate Account Now
                  </a>
                </div>
              )}
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => handleResend(pendingActivation.email)}
              >
                Resend Activation Email
              </button>
            </div>
          ) : (
            <>
              <h1 className="display-title" style={{ fontSize: '2.2rem', margin: '0 0 8px' }}>
                {mode === 'login' ? 'Welcome Back' : 'Join ShopEase'}
              </h1>
              <p style={{ margin: '0 0 22px', color: 'var(--ink-muted)', fontSize: '0.9rem' }}>
                {mode === 'login'
                  ? 'Access your saved bag, wishlist, order history, and express checkout.'
                  : 'Create a customer account with email activation, bcrypt hashing, and JWT.'}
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

                {mode === 'login' && (
                  <div style={{ textAlign: 'right', fontSize: '0.84rem' }}>
                    <Link to="/forgot-password" style={{ color: 'var(--primary)', fontWeight: 600 }}>
                      Forgot password?
                    </Link>
                  </div>
                )}

                <button type="submit" className="btn btn-primary" style={{ marginTop: 4 }} disabled={submitting}>
                  {submitting ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
                </button>
              </form>

              {needsVerificationEmail && (
                <div
                  style={{
                    marginTop: 14,
                    padding: 12,
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--warning-soft)',
                    fontSize: '0.84rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 10,
                  }}
                >
                  <span>Account not activated yet.</span>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => handleResend(needsVerificationEmail)}
                  >
                    Resend Link
                  </button>
                </div>
              )}
            </>
          )}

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
