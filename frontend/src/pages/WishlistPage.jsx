import React, { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { apiRequest } from '../api/client';
import { formatMoney } from '../config/env';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

export default function WishlistPage() {
  const { user, loading: authLoading } = useAuth();
  const { addToCart } = useCart();
  const { addToast } = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    apiRequest('/wishlist')
      .then(setItems)
      .finally(() => setLoading(false));
  }, [user]);

  if (!authLoading && !user) return <Navigate to="/auth" replace />;

  const handleRemove = async (productId) => {
    try {
      const updated = await apiRequest(`/wishlist/${productId}`, { method: 'DELETE' });
      setItems(updated);
      addToast('Removed from wishlist.');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  return (
    <section className="page-section">
      <div className="container">
        <h1 className="display-title" style={{ fontSize: '2.6rem', margin: '0 0 24px' }}>
          Saved Wishlist ({items.length})
        </h1>

        {loading ? (
          <p style={{ color: 'var(--ink-muted)' }}>Loading your saved pieces...</p>
        ) : items.length === 0 ? (
          <div className="card" style={{ padding: 48, textAlign: 'center' }}>
            <Heart size={36} color="var(--accent)" style={{ margin: '0 auto 12px' }} />
            <h3 style={{ margin: '0 0 8px' }}>Your wishlist is empty</h3>
            <p style={{ color: 'var(--ink-muted)', margin: '0 0 18px' }}>
              Save your favorite pieces while browsing the collection.
            </p>
            <Link to="/shop" className="btn btn-primary">
              Explore Collection
            </Link>
          </div>
        ) : (
          <div className="grid-products">
            {items.map((w) => (
              <article key={w.id} className="card product-card">
                <Link to={`/products/${w.product_id}`} className="product-media">
                  <img src={w.product.image_url} alt={w.product.title} />
                </Link>
                <div className="product-body">
                  <span className="product-category">{w.product.category?.name || 'Saved'}</span>
                  <Link to={`/products/${w.product_id}`}>
                    <h3 className="product-title">{w.product.title}</h3>
                  </Link>
                  <div className="product-footer">
                    <span className="price-current">{formatMoney(w.product.price)}</span>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => addToCart(w.product, 1)}
                      >
                        <ShoppingBag size={14} /> Add
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => handleRemove(w.product_id)}
                        aria-label="Remove from wishlist"
                      >
                        <Trash2 size={15} color="var(--danger)" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
