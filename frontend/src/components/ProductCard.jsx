import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Plus, Star } from 'lucide-react';
import { apiRequest } from '../api/client';
import { formatMoney } from '../config/env';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

export default function ProductCard({ product }) {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { addToast } = useToast();

  const handleSaveWishlist = async (e) => {
    e.preventDefault();
    if (!user) {
      addToast('Sign in to save items to your wishlist.', 'error');
      return;
    }
    try {
      await apiRequest(`/wishlist/${product.id}`, { method: 'POST' });
      addToast(`Saved "${product.title}" to wishlist.`);
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  return (
    <article className="card product-card">
      <Link to={`/products/${product.id}`} className="product-media">
        <img src={product.image_url} alt={product.title} loading="lazy" />
        {product.badge && (
          <span className="badge badge-primary product-badge-pos">{product.badge}</span>
        )}
        <button
          type="button"
          onClick={handleSaveWishlist}
          aria-label="Save to wishlist"
          style={{
            position: 'absolute',
            top: 10,
            right: 10,
            width: 34,
            height: 34,
            borderRadius: '50%',
            border: 'none',
            background: 'rgba(255,255,255,0.9)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            color: 'var(--accent)',
          }}
        >
          <Heart size={16} />
        </button>
      </Link>

      <div className="product-body">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="product-category">{product.category?.name || 'Collection'}</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.82rem', fontWeight: 600, color: 'var(--ink-muted)' }}>
            <Star size={14} fill="var(--accent)" color="var(--accent)" />
            {Number(product.rating).toFixed(1)}
          </span>
        </div>

        <Link to={`/products/${product.id}`}>
          <h3 className="product-title">{product.title}</h3>
        </Link>

        <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--ink-muted)', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {product.description}
        </p>

        <div className="product-footer">
          <div className="price-wrap">
            <span className="price-current">{formatMoney(product.price)}</span>
            {product.compare_at_price && (
              <span className="price-compare">{formatMoney(product.compare_at_price)}</span>
            )}
          </div>

          <button
            type="button"
            className="btn btn-primary btn-sm"
            disabled={product.stock <= 0}
            onClick={() => addToCart(product, 1)}
          >
            <Plus size={15} />
            {product.stock > 0 ? 'Add' : 'Sold Out'}
          </button>
        </div>
      </div>
    </article>
  );
}
