import React from 'react';
import { Link } from 'react-router-dom';
import { Trash2, ArrowRight, ShoppingBag } from 'lucide-react';
import { ENV, formatMoney } from '../config/env';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function CartPage() {
  const { user } = useAuth();
  const { cart, upsertItem, removeItem } = useCart();

  if (!user) {
    return (
      <section className="page-section">
        <div className="container">
          <div className="card" style={{ padding: 48, textAlign: 'center', maxWidth: 540, margin: '0 auto' }}>
            <ShoppingBag size={36} color="var(--primary)" style={{ margin: '0 auto 14px' }} />
            <h1 className="display-title" style={{ fontSize: '2.2rem', margin: '0 0 10px' }}>
              Your Shopping Bag
            </h1>
            <p style={{ color: 'var(--ink-muted)', margin: '0 0 22px' }}>
              Sign in to sync your bag securely across sessions and proceed to checkout.
            </p>
            <Link to="/auth" className="btn btn-primary">
              Sign In to Continue
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const remainingForFree = Math.max(0, ENV.FREE_SHIPPING_THRESHOLD - Number(cart.subtotal || 0));

  return (
    <section className="page-section">
      <div className="container">
        <h1 className="display-title" style={{ fontSize: '2.6rem', margin: '0 0 24px' }}>
          Shopping Bag ({cart.item_count})
        </h1>

        {cart.items.length === 0 ? (
          <div className="card" style={{ padding: 48, textAlign: 'center' }}>
            <h3 style={{ margin: '0 0 8px' }}>Your bag is currently empty</h3>
            <p style={{ color: 'var(--ink-muted)', margin: '0 0 20px' }}>
              Discover our latest audio, living, and carry pieces.
            </p>
            <Link to="/shop" className="btn btn-primary">
              Browse Collection
            </Link>
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'minmax(0, 1.6fr) minmax(290px, 1fr)',
              gap: 28,
              alignItems: 'start',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {cart.items.map((item) => (
                <div
                  key={item.id}
                  className="card"
                  style={{
                    padding: 16,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 18,
                    flexWrap: 'wrap',
                  }}
                >
                  <img
                    src={item.product.image_url}
                    alt={item.product.title}
                    style={{ width: 92, height: 74, objectFit: 'cover', borderRadius: 'var(--radius-sm)' }}
                  />
                  <div style={{ flex: 1, minWidth: 160 }}>
                    <Link to={`/products/${item.product_id}`} style={{ fontWeight: 700, fontSize: '1.02rem' }}>
                      {item.product.title}
                    </Link>
                    <div style={{ color: 'var(--ink-muted)', fontSize: '0.88rem', marginTop: 4 }}>
                      {formatMoney(item.product.price)} each
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <select
                      className="select"
                      style={{ width: 78 }}
                      value={item.quantity}
                      onChange={(e) => upsertItem(item.product_id, Number(e.target.value))}
                    >
                      {Array.from({ length: Math.min(10, item.product.stock) }, (_, idx) => idx + 1).map((n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ))}
                    </select>

                    <strong style={{ minWidth: 74, textAlign: 'right', color: 'var(--primary)' }}>
                      {formatMoney(Number(item.product.price) * item.quantity)}
                    </strong>

                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => removeItem(item.product_id)}
                      aria-label="Remove item"
                    >
                      <Trash2 size={16} color="var(--danger)" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <aside className="card" style={{ padding: 24 }}>
              <h2 style={{ margin: '0 0 16px', fontSize: '1.15rem' }}>Order Summary</h2>

              <div
                style={{
                  background: 'var(--bg-sand)',
                  padding: '10px 14px',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.85rem',
                  marginBottom: 18,
                }}
              >
                {remainingForFree === 0
                  ? 'You unlocked complimentary express shipping!'
                  : `Add ${formatMoney(remainingForFree)} more for complimentary shipping.`}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: '0.94rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--ink-muted)' }}>Subtotal</span>
                  <span>{formatMoney(cart.subtotal)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--ink-muted)' }}>Estimated Tax ({Math.round(ENV.TAX_RATE * 100)}%)</span>
                  <span>{formatMoney(cart.tax_amount)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--ink-muted)' }}>Shipping</span>
                  <span>{Number(cart.shipping_amount) === 0 ? 'Free' : formatMoney(cart.shipping_amount)}</span>
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    paddingTop: 12,
                    marginTop: 6,
                    borderTop: '1px solid var(--border)',
                    fontWeight: 700,
                    fontSize: '1.12rem',
                    color: 'var(--primary)',
                  }}
                >
                  <span>Total</span>
                  <span>{formatMoney(cart.total_amount)}</span>
                </div>
              </div>

              <Link to="/checkout" className="btn btn-accent" style={{ width: '100%', marginTop: 20 }}>
                Proceed to Checkout <ArrowRight size={17} />
              </Link>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
}
