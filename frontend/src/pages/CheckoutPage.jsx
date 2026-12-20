import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { apiRequest } from '../api/client';
import { formatMoney } from '../config/env';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

export default function CheckoutPage() {
  const { user } = useAuth();
  const { cart, fetchCart } = useCart();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    shipping_name: user?.full_name || '',
    shipping_address: '',
    shipping_city: '',
    shipping_postal_code: '',
    shipping_country: 'United States',
    payment_method: 'card',
  });
  const [submitting, setSubmitting] = useState(false);

  if (!user) return <Navigate to="/auth" replace />;
  if (cart.items.length === 0) return <Navigate to="/cart" replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const order = await apiRequest('/orders/checkout', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      await fetchCart();
      addToast(`Order ${order.order_number} confirmed!`);
      navigate('/orders');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page-section">
      <div className="container">
        <h1 className="display-title" style={{ fontSize: '2.6rem', margin: '0 0 24px' }}>
          Secure Checkout
        </h1>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1.5fr) minmax(290px, 1fr)',
            gap: 28,
            alignItems: 'start',
          }}
        >
          <form onSubmit={handleSubmit} className="card" style={{ padding: 26, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <h2 style={{ margin: '0 0 4px', fontSize: '1.15rem' }}>Shipping Destination</h2>

            <div className="field">
              <label htmlFor="shipping_name">Full Name</label>
              <input
                id="shipping_name"
                className="input"
                required
                value={form.shipping_name}
                onChange={(e) => setForm({ ...form, shipping_name: e.target.value })}
              />
            </div>

            <div className="field">
              <label htmlFor="shipping_address">Street Address</label>
              <input
                id="shipping_address"
                className="input"
                required
                placeholder="420 Market Street, Suite 4B"
                value={form.shipping_address}
                onChange={(e) => setForm({ ...form, shipping_address: e.target.value })}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <div className="field">
                <label htmlFor="shipping_city">City</label>
                <input
                  id="shipping_city"
                  className="input"
                  required
                  value={form.shipping_city}
                  onChange={(e) => setForm({ ...form, shipping_city: e.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="shipping_postal_code">Postal Code</label>
                <input
                  id="shipping_postal_code"
                  className="input"
                  required
                  value={form.shipping_postal_code}
                  onChange={(e) => setForm({ ...form, shipping_postal_code: e.target.value })}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <div className="field">
                <label htmlFor="shipping_country">Country</label>
                <input
                  id="shipping_country"
                  className="input"
                  required
                  value={form.shipping_country}
                  onChange={(e) => setForm({ ...form, shipping_country: e.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="payment_method">Payment Method</label>
                <select
                  id="payment_method"
                  className="select"
                  value={form.payment_method}
                  onChange={(e) => setForm({ ...form, payment_method: e.target.value })}
                >
                  <option value="card">Credit / Debit Card</option>
                  <option value="upi">UPI Instant</option>
                  <option value="cod">Cash on Delivery</option>
                </select>
              </div>
            </div>

            <button type="submit" className="btn btn-accent" style={{ marginTop: 10 }} disabled={submitting}>
              <Lock size={16} />
              {submitting ? 'Confirming Order...' : `Place Order · ${formatMoney(cart.total_amount)}`}
            </button>
          </form>

          <aside className="card" style={{ padding: 24 }}>
            <h2 style={{ margin: '0 0 16px', fontSize: '1.12rem' }}>Items ({cart.item_count})</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 18 }}>
              {cart.items.map((item) => (
                <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                  <span>
                    {item.product.title} × {item.quantity}
                  </span>
                  <strong>{formatMoney(Number(item.product.price) * item.quantity)}</strong>
                </div>
              ))}
            </div>
            <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12, display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.9rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--ink-muted)' }}>Subtotal</span>
                <span>{formatMoney(cart.subtotal)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--ink-muted)' }}>Tax</span>
                <span>{formatMoney(cart.tax_amount)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--ink-muted)' }}>Shipping</span>
                <span>{Number(cart.shipping_amount) === 0 ? 'Free' : formatMoney(cart.shipping_amount)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1.1rem', color: 'var(--primary)', marginTop: 6 }}>
                <span>Total</span>
                <span>{formatMoney(cart.total_amount)}</span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
