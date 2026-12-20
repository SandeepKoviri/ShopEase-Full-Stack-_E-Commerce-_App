import React from 'react';
import { Link } from 'react-router-dom';
import { Shield } from 'lucide-react';
import { ENV } from '../config/env';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="display-title" style={{ fontSize: '2rem', color: '#fff', marginBottom: 10 }}>
              {ENV.APP_NAME}
            </div>
            <p style={{ color: '#cbd5d0', fontSize: '0.92rem', maxWidth: 320, margin: 0 }}>
              Thoughtfully crafted essentials for workspace, home, and travel. Built with security-first architecture.
            </p>
          </div>

          <div>
            <h4 style={{ margin: '0 0 12px', fontSize: '0.88rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#f3c6b6' }}>
              Storefront
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.9rem' }}>
              <Link to="/shop">All Products</Link>
              <Link to="/shop?category=audio-tech">Audio & Tech</Link>
              <Link to="/shop?category=home-living">Home & Living</Link>
              <Link to="/shop?category=carry-travel">Carry & Travel</Link>
            </div>
          </div>

          <div>
            <h4 style={{ margin: '0 0 12px', fontSize: '0.88rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#f3c6b6' }}>
              Account
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.9rem' }}>
              <Link to="/auth">Sign In / Register</Link>
              <Link to="/cart">Shopping Bag</Link>
              <Link to="/orders">Order History</Link>
            </div>
          </div>

          <div>
            <h4 style={{ margin: '0 0 12px', fontSize: '0.88rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#f3c6b6' }}>
              Security
            </h4>
            <p style={{ margin: 0, fontSize: '0.86rem', color: '#cbd5d0', display: 'flex', alignItems: 'flex-start', gap: 8 }}>
              <Shield size={16} style={{ flexShrink: 0, marginTop: 2 }} />
              JWT-authenticated sessions, bcrypt hashing, and server-verified pricing.
            </p>
          </div>
        </div>

        <div
          style={{
            marginTop: 38,
            paddingTop: 20,
            borderTop: '1px solid rgba(255,255,255,0.14)',
            display: 'flex',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
            fontSize: '0.82rem',
            color: '#b8c4bf',
          }}
        >
          <span>© {new Date().getFullYear()} {ENV.APP_NAME}. All rights reserved.</span>
          <span>Warm Editorial UI · FastAPI + React</span>
        </div>
      </div>
    </footer>
  );
}
