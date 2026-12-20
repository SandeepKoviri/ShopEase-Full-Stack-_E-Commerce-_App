import React, { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Package } from 'lucide-react';
import { apiRequest } from '../api/client';
import { formatMoney } from '../config/env';
import { useAuth } from '../context/AuthContext';

export default function OrdersPage() {
  const { user, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    apiRequest('/orders')
      .then(setOrders)
      .finally(() => setLoading(false));
  }, [user]);

  if (!authLoading && !user) return <Navigate to="/auth" replace />;

  return (
    <section className="page-section">
      <div className="container">
        <h1 className="display-title" style={{ fontSize: '2.6rem', margin: '0 0 24px' }}>
          Order History
        </h1>

        {loading ? (
          <p style={{ color: 'var(--ink-muted)' }}>Loading your orders...</p>
        ) : orders.length === 0 ? (
          <div className="card" style={{ padding: 48, textAlign: 'center' }}>
            <Package size={36} color="var(--primary)" style={{ margin: '0 auto 12px' }} />
            <h3 style={{ margin: '0 0 8px' }}>No orders yet</h3>
            <p style={{ color: 'var(--ink-muted)', margin: '0 0 18px' }}>
              Your confirmed purchases and tracking details will appear here.
            </p>
            <Link to="/shop" className="btn btn-primary">
              Start Shopping
            </Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {orders.map((order) => (
              <div key={order.id} className="card" style={{ padding: 22 }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 12,
                    paddingBottom: 14,
                    borderBottom: '1px solid var(--border)',
                  }}
                >
                  <div>
                    <strong style={{ fontSize: '1.05rem', color: 'var(--primary)' }}>{order.order_number}</strong>
                    <div style={{ fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
                      Placed on {new Date(order.created_at).toLocaleDateString()} · Ship to {order.shipping_city},{' '}
                      {order.shipping_country}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span className="badge badge-success">{order.status}</span>
                    <strong style={{ fontSize: '1.08rem' }}>{formatMoney(order.total_amount)}</strong>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingTop: 14 }}>
                  {order.items.map((item) => (
                    <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                      <img
                        src={item.product_image}
                        alt={item.product_title}
                        style={{ width: 52, height: 42, objectFit: 'cover', borderRadius: 6 }}
                      />
                      <span style={{ flex: 1, fontWeight: 500 }}>
                        {item.product_title} × {item.quantity}
                      </span>
                      <span style={{ fontWeight: 600 }}>{formatMoney(item.line_total)}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
