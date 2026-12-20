import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, AlertCircle, Loader } from 'lucide-react';
import { apiRequest } from '../api/client';

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const [status, setStatus] = useState('loading');
  const [message, setMessage] = useState('Verifying your activation link...');

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setMessage('Missing activation token.');
      return;
    }
    apiRequest(`/auth/verify-email?token=${encodeURIComponent(token)}`)
      .then((res) => {
        setStatus('success');
        setMessage(res.message);
      })
      .catch((err) => {
        setStatus('error');
        setMessage(err.message || 'Activation link is invalid or expired.');
      });
  }, [token]);

  return (
    <section className="page-section">
      <div className="container">
        <div className="card" style={{ maxWidth: 480, margin: '0 auto', padding: 36, textAlign: 'center' }}>
          {status === 'loading' && <Loader size={38} color="var(--primary)" style={{ margin: '0 auto 14px' }} />}
          {status === 'success' && <CheckCircle2 size={42} color="var(--success)" style={{ margin: '0 auto 14px' }} />}
          {status === 'error' && <AlertCircle size={42} color="var(--danger)" style={{ margin: '0 auto 14px' }} />}

          <h1 className="display-title" style={{ fontSize: '2.2rem', margin: '0 0 10px' }}>
            {status === 'loading' ? 'Activating Account' : status === 'success' ? 'Account Activated' : 'Activation Failed'}
          </h1>
          <p style={{ color: 'var(--ink-muted)', margin: '0 0 24px' }}>{message}</p>

          <Link to="/auth" className="btn btn-primary">
            {status === 'success' ? 'Sign In Now' : 'Back to Sign In'}
          </Link>
        </div>
      </div>
    </section>
  );
}
