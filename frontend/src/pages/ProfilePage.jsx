import React, { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { CheckCircle2, User } from 'lucide-react';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function ProfilePage() {
  const { user, loading: authLoading, refreshUser } = useAuth();
  const { addToast } = useToast();
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [saving, setSaving] = useState(false);

  if (!authLoading && !user) return <Navigate to="/auth" replace />;
  if (!user) return null;

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiRequest('/auth/me', {
        method: 'PUT',
        body: JSON.stringify({ full_name: fullName }),
      });
      await refreshUser();
      addToast('Profile updated.');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="page-section">
      <div className="container">
        <div className="card" style={{ maxWidth: 520, margin: '0 auto', padding: 30 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 18 }}>
            <User size={26} color="var(--primary)" />
            <h1 className="display-title" style={{ fontSize: '2.2rem', margin: 0 }}>
              Account Profile
            </h1>
          </div>

          <div style={{ display: 'flex', gap: 10, marginBottom: 22 }}>
            <span className="badge badge-success">
              <CheckCircle2 size={12} /> {user.is_verified ? 'Email Verified' : 'Pending Verification'}
            </span>
            <span className="badge badge-accent">{user.role}</span>
          </div>

          <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="field">
              <label htmlFor="profile-email">Email Address</label>
              <input id="profile-email" className="input" value={user.email} disabled />
            </div>

            <div className="field">
              <label htmlFor="profile-name">Full Name</label>
              <input
                id="profile-name"
                className="input"
                required
                minLength={2}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
