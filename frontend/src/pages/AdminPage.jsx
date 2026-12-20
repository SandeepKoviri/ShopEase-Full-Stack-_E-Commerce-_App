import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Plus, Trash2 } from 'lucide-react';
import { apiRequest } from '../api/client';
import { formatMoney } from '../config/env';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function AdminPage() {
  const { user, loading: authLoading } = useAuth();
  const { addToast } = useToast();

  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [newProd, setNewProd] = useState({
    title: '',
    slug: '',
    description: '',
    price: '',
    stock: '15',
    sku: '',
    image_url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80',
    category_id: '',
    badge: 'New Arrival',
    is_featured: true,
  });

  const loadAll = async () => {
    const [st, prods, cats, ords] = await Promise.all([
      apiRequest('/admin/stats'),
      apiRequest('/products?page_size=50'),
      apiRequest('/categories'),
      apiRequest('/orders/all'),
    ]);
    setStats(st);
    setProducts(prods.items || []);
    setCategories(cats || []);
    setOrders(ords || []);
    if (cats?.length && !newProd.category_id) {
      setNewProd((prev) => ({ ...prev, category_id: String(cats[0].id) }));
    }
  };

  useEffect(() => {
    if (user?.role === 'admin') {
      loadAll().catch((err) => addToast(err.message, 'error'));
    }
  }, [user]);

  if (!authLoading && (!user || user.role !== 'admin')) {
    return <Navigate to="/" replace />;
  }

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/products', {
        method: 'POST',
        body: JSON.stringify({
          ...newProd,
          price: Number(newProd.price),
          stock: Number(newProd.stock),
          category_id: Number(newProd.category_id),
        }),
      });
      addToast('Product added to catalog.');
      setNewProd((prev) => ({ ...prev, title: '', slug: '', description: '', price: '', sku: '' }));
      loadAll();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleDeleteProduct = async (id) => {
    try {
      await apiRequest(`/products/${id}`, { method: 'DELETE' });
      addToast('Product archived.');
      loadAll();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleStatusChange = async (orderId, status) => {
    try {
      await apiRequest(`/orders/${orderId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      addToast('Order status updated.');
      loadAll();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  return (
    <section className="page-section">
      <div className="container">
        <h1 className="display-title" style={{ fontSize: '2.6rem', margin: '0 0 24px' }}>
          Storefront Admin
        </h1>

        {stats && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
              gap: 16,
              marginBottom: 34,
            }}
          >
            <div className="card" style={{ padding: 18 }}>
              <div style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>Total Revenue</div>
              <div style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--primary)' }}>
                {formatMoney(stats.total_revenue)}
              </div>
            </div>
            <div className="card" style={{ padding: 18 }}>
              <div style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>Orders</div>
              <div style={{ fontSize: '1.6rem', fontWeight: 700 }}>{stats.total_orders}</div>
            </div>
            <div className="card" style={{ padding: 18 }}>
              <div style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>Active Products</div>
              <div style={{ fontSize: '1.6rem', fontWeight: 700 }}>{stats.total_products}</div>
            </div>
            <div className="card" style={{ padding: 18 }}>
              <div style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>Low Stock (≤10)</div>
              <div style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--accent)' }}>
                {stats.low_stock_products}
              </div>
            </div>
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 28, alignItems: 'start' }}>
          {/* Add Product Form */}
          <form onSubmit={handleCreateProduct} className="card" style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h2 style={{ margin: '0 0 6px', fontSize: '1.15rem' }}>Add New Product</h2>
            <input
              className="input"
              placeholder="Title"
              required
              value={newProd.title}
              onChange={(e) => setNewProd({ ...newProd, title: e.target.value })}
            />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <input
                className="input"
                placeholder="slug-like-this"
                required
                pattern="^[a-z0-9-]+$"
                value={newProd.slug}
                onChange={(e) => setNewProd({ ...newProd, slug: e.target.value })}
              />
              <input
                className="input"
                placeholder="SKU (e.g. SE-NEW-01)"
                required
                value={newProd.sku}
                onChange={(e) => setNewProd({ ...newProd, sku: e.target.value })}
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
              <input
                className="input"
                type="number"
                step="0.01"
                placeholder="Price"
                required
                value={newProd.price}
                onChange={(e) => setNewProd({ ...newProd, price: e.target.value })}
              />
              <input
                className="input"
                type="number"
                placeholder="Stock"
                required
                value={newProd.stock}
                onChange={(e) => setNewProd({ ...newProd, stock: e.target.value })}
              />
              <select
                className="select"
                value={newProd.category_id}
                onChange={(e) => setNewProd({ ...newProd, category_id: e.target.value })}
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <input
              className="input"
              placeholder="Image URL"
              required
              value={newProd.image_url}
              onChange={(e) => setNewProd({ ...newProd, image_url: e.target.value })}
            />
            <textarea
              className="textarea"
              rows={3}
              placeholder="Product description (min 10 chars)..."
              required
              minLength={10}
              value={newProd.description}
              onChange={(e) => setNewProd({ ...newProd, description: e.target.value })}
            />
            <button type="submit" className="btn btn-primary">
              <Plus size={16} /> Publish Product
            </button>
          </form>

          {/* Catalog Table */}
          <div className="card" style={{ padding: 22 }}>
            <h2 style={{ margin: '0 0 14px', fontSize: '1.15rem' }}>Inventory ({products.length})</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 420, overflowY: 'auto' }}>
              {products.map((p) => (
                <div
                  key={p.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                    paddingBottom: 10,
                    borderBottom: '1px solid var(--border)',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600 }}>{p.title}</div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
                      {formatMoney(p.price)} · Stock: {p.stock}
                    </div>
                  </div>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => handleDeleteProduct(p.id)}>
                    <Trash2 size={15} color="var(--danger)" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Orders Management */}
        <div className="card" style={{ padding: 22, marginTop: 28 }}>
          <h2 style={{ margin: '0 0 14px', fontSize: '1.15rem' }}>Recent Orders ({orders.length})</h2>
          {orders.length === 0 ? (
            <p style={{ color: 'var(--ink-muted)', margin: 0 }}>No orders placed yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {orders.map((ord) => (
                <div
                  key={ord.id}
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    paddingBottom: 12,
                    borderBottom: '1px solid var(--border)',
                  }}
                >
                  <div>
                    <strong>{ord.order_number}</strong> · {ord.shipping_name} ({formatMoney(ord.total_amount)})
                  </div>
                  <select
                    className="select"
                    style={{ width: 160 }}
                    value={ord.status}
                    onChange={(e) => handleStatusChange(ord.id, e.target.value)}
                  >
                    <option value="confirmed">Confirmed</option>
                    <option value="processing">Processing</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
