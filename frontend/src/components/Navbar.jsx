import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ShoppingBag, ShieldCheck, LogOut, User, Heart } from 'lucide-react';
import { ENV, formatMoney } from '../config/env';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="site-header">
      <div className="announcement-bar">
        Complimentary express shipping on orders over {formatMoney(ENV.FREE_SHIPPING_THRESHOLD)} · Curated Atelier Collection
      </div>
      <div className="container nav-inner">
        <Link to="/" className="brand-logo">
          <span className="brand-dot" />
          {ENV.APP_NAME}
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} end>
            Home
          </NavLink>
          <NavLink to="/shop" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Collection
          </NavLink>
          {user && (
            <>
              <NavLink to="/orders" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                Orders
              </NavLink>
              <NavLink to="/wishlist" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                Wishlist
              </NavLink>
            </>
          )}
          {user?.role === 'admin' && (
            <NavLink to="/admin" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <ShieldCheck size={15} /> Admin
              </span>
            </NavLink>
          )}
        </nav>

        <div className="nav-actions">
          <Link to="/cart" className="cart-pill" aria-label="Shopping bag">
            <ShoppingBag size={17} />
            <span>Bag</span>
            <span className="cart-count">{cart.item_count}</span>
          </Link>

          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Link to="/wishlist" className="btn btn-ghost btn-sm" title="Wishlist" aria-label="Wishlist">
                <Heart size={16} />
              </Link>
              <Link to="/profile" className="btn btn-ghost btn-sm" title="Profile">
                <User size={16} />
                <span style={{ maxWidth: 110, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {user.full_name.split(' ')[0]}
                </span>
              </Link>
              <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout} title="Sign out">
                <LogOut size={15} />
              </button>
            </div>
          ) : (
            <Link to="/auth" className="btn btn-primary btn-sm">
              <User size={15} /> Sign In
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
