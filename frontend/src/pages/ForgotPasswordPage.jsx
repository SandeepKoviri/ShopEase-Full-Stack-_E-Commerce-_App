import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail } from 'lucide-react';
import { apiRequest } from '../api/client';
import { useToast } from '../context/ToastContext';

export default function ForgotPasswordPage() {
  const { addToast } = useToast();
  const [email, setEmail] = useState('');
  const [previewUrl, setPreviewUrl] = useState(null);
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiRequest('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      setSent(true);
      setPreviewUrl(res.preview_url || null);
      addToast(res.message);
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
          <h1 className="display-title" style={{ fontSize: '2.2rem', margin: '0 0 8px' }}>
            Reset Password
          </h1>
          <p style={{ margin: '0 0 22px', color: 'var(--ink-muted)', fontSize: '0.92rem' }}>
            Enter your account email and we will send you a secure password reset link.
          </p>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="field">
              <label htmlFor="forgot-email">Email Address</label>
              <input
                id="forgot-email"
                type="email"
                className="input"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={submitting}>
              <Mail size={16} />
              {submitting ? 'Sending...' : 'Send Reset Link'}
            </button>
          </form>

          {sent && previewUrl && (
            <div
              style={{
                marginTop: 18,
                padding: 14,
                borderRadius: 'var(--radius-sm)',
                background: 'var(--bg-sand)',
                fontSize: '0.84rem',
              }}
            >
              <strong>Dev SMTP Preview:</strong>{' '}
              <a href={previewUrl} style={{ color: 'var(--primary)', fontWeight: 700, textDecoration: 'underline' }}>
                Click here to reset password
              </a>
            </div>
          )}

          <div style={{ marginTop: 18, fontSize: '0.88rem' }}>
            <Link to="/auth" style={{ color: 'var(--primary)', fontWeight: 600 }}>
              ← Return to Sign In
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
