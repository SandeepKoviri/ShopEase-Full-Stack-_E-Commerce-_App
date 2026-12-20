import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ShoppingBag, Star, Check } from 'lucide-react';
import { apiRequest } from '../api/client';
import { formatMoney } from '../config/env';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

export default function ProductDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { addToast } = useToast();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    const [prod, revs] = await Promise.all([
      apiRequest(`/products/${id}`),
      apiRequest(`/products/${id}/reviews`),
    ]);
    setProduct(prod);
    setReviews(revs);
  };

  useEffect(() => {
    loadData().catch(() => {});
  }, [id]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiRequest(`/products/${id}/reviews`, {
        method: 'POST',
        body: JSON.stringify({ rating: Number(rating), comment }),
      });
      setComment('');
      addToast('Thank you! Your review has been published.');
      await loadData();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (!product) {
    return (
      <section className="page-section">
        <div className="container">Loading product details...</div>
      </section>
    );
  }

  return (
    <section className="page-section">
      <div className="container">
        <Link to="/shop" className="btn btn-ghost btn-sm" style={{ marginBottom: 24 }}>
          <ArrowLeft size={16} /> Back to Collection
        </Link>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: 44,
            alignItems: 'start',
          }}
        >
          <div className="card" style={{ overflow: 'hidden', aspectRatio: '4 / 3', background: 'var(--bg-sand)' }}>
            <img
              src={product.image_url}
              alt={product.title}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <span className="product-category">{product.category?.name}</span>
              {product.badge && <span className="badge badge-accent">{product.badge}</span>}
            </div>

            <h1 className="display-title" style={{ fontSize: '2.7rem', margin: '0 0 12px' }}>
              {product.title}
            </h1>

            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 18 }}>
              <div className="price-wrap">
                <span className="price-current" style={{ fontSize: '1.5rem' }}>
                  {formatMoney(product.price)}
                </span>
                {product.compare_at_price && (
                  <span className="price-compare">{formatMoney(product.compare_at_price)}</span>
                )}
              </div>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: '0.9rem', fontWeight: 600 }}>
                <Star size={16} fill="var(--accent)" color="var(--accent)" />
                {Number(product.rating).toFixed(1)} ({product.review_count} reviews)
              </span>
            </div>

            <p style={{ color: 'var(--ink-muted)', fontSize: '1rem', marginBottom: 24 }}>{product.description}</p>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 24, fontSize: '0.9rem' }}>
              <Check size={16} color="var(--success)" />
              <span>
                {product.stock > 0 ? `${product.stock} in stock · SKU ${product.sku}` : 'Currently out of stock'}
              </span>
            </div>

            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <select
                className="select"
                style={{ width: 92 }}
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                disabled={product.stock <= 0}
              >
                {Array.from({ length: Math.min(10, Math.max(1, product.stock)) }, (_, idx) => idx + 1).map((n) => (
                  <option key={n} value={n}>
                    Qty {n}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="btn btn-primary"
                style={{ flex: 1 }}
                disabled={product.stock <= 0}
                onClick={() => addToCart(product, quantity)}
              >
                <ShoppingBag size={17} /> Add to Bag
              </button>
            </div>
          </div>
        </div>

        {/* Reviews */}
        <div style={{ marginTop: 64, paddingTop: 40, borderTop: '1px solid var(--border)' }}>
          <h2 className="display-title" style={{ fontSize: '2rem', margin: '0 0 24px' }}>
            Customer Reviews
          </h2>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
              gap: 28,
              alignItems: 'start',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {reviews.length === 0 ? (
                <p style={{ color: 'var(--ink-muted)' }}>No reviews yet. Be the first to share your thoughts.</p>
              ) : (
                reviews.map((r) => (
                  <div key={r.id} className="card" style={{ padding: 18 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                      <strong>{r.user_name}</strong>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: 600 }}>
                        <Star size={14} fill="var(--accent)" color="var(--accent)" /> {r.rating}/5
                      </span>
                    </div>
                    <p style={{ margin: 0, color: 'var(--ink-muted)', fontSize: '0.92rem' }}>{r.comment}</p>
                  </div>
                ))
              )}
            </div>

            <div className="card" style={{ padding: 22 }}>
              <h3 style={{ margin: '0 0 14px', fontSize: '1.08rem' }}>Write a Review</h3>
              {!user ? (
                <p style={{ margin: 0, color: 'var(--ink-muted)' }}>
                  Please <Link to="/auth" style={{ color: 'var(--primary)', fontWeight: 700 }}>sign in</Link> to leave a review.
                </p>
              ) : (
                <form onSubmit={handleReviewSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <div className="field">
                    <label htmlFor="rating">Rating</label>
                    <select
                      id="rating"
                      className="select"
                      value={rating}
                      onChange={(e) => setRating(e.target.value)}
                    >
                      <option value={5}>5 — Exceptional</option>
                      <option value={4}>4 — Very Good</option>
                      <option value={3}>3 — Good</option>
                      <option value={2}>2 — Fair</option>
                      <option value={1}>1 — Poor</option>
                    </select>
                  </div>
                  <div className="field">
                    <label htmlFor="comment">Comment</label>
                    <textarea
                      id="comment"
                      className="textarea"
                      rows={3}
                      required
                      minLength={4}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Share your experience with material quality and fit..."
                    />
                  </div>
                  <button type="submit" className="btn btn-primary" disabled={submitting}>
                    {submitting ? 'Publishing...' : 'Publish Review'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
