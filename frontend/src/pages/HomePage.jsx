import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Truck, Sparkles } from 'lucide-react';
import { apiRequest } from '../api/client';
import ProductCard from '../components/ProductCard';

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([apiRequest('/products?featured=true&page_size=4'), apiRequest('/categories')])
      .then(([prodData, catData]) => {
        setFeatured(prodData.items || []);
        setCategories(catData || []);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* Editorial Hero */}
      <section
        style={{
          background: 'linear-gradient(135deg, #0f3d3e 0%, #154e4f 60%, #1c5b58 100%)',
          color: '#faf7f2',
          padding: '72px 0',
        }}
      >
        <div
          className="container"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: 44,
            alignItems: 'center',
          }}
        >
          <div>
            <span
              className="badge"
              style={{
                background: 'rgba(200, 90, 50, 0.22)',
                color: '#ffd6c7',
                border: '1px solid rgba(255, 214, 199, 0.25)',
                marginBottom: 18,
              }}
            >
              <Sparkles size={13} /> Winter Atelier Edition
            </span>
            <h1 className="display-title" style={{ fontSize: 'clamp(2.8rem, 5vw, 4.3rem)', margin: '0 0 18px' }}>
              Objects crafted for quiet focus and warm living.
            </h1>
            <p style={{ color: '#d5e0dc', fontSize: '1.05rem', maxWidth: 500, margin: '0 0 28px' }}>
              Explore our curated collection of tactile audio gear, architectural lighting, organic textiles, and
              weatherproof carry essentials.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
              <Link to="/shop" className="btn btn-accent">
                Explore Collection <ArrowRight size={17} />
              </Link>
              <Link
                to="/shop?category=audio-tech"
                className="btn btn-outline"
                style={{ color: '#faf7f2', borderColor: 'rgba(250,247,242,0.35)' }}
              >
                Audio & Desk
              </Link>
            </div>
          </div>

          <div
            style={{
              borderRadius: 'var(--radius-lg)',
              overflow: 'hidden',
              boxShadow: '0 28px 60px rgba(0,0,0,0.28)',
              border: '1px solid rgba(255,255,255,0.12)',
              aspectRatio: '4 / 3',
            }}
          >
            <img
              src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1100&q=80"
              alt="ShopEase curated studio headphones"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>
        </div>
      </section>

      {/* Value Pillars */}
      <section style={{ background: 'var(--bg-sand)', borderBottom: '1px solid var(--border)', padding: '22px 0' }}>
        <div
          className="container"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: 18,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Truck size={20} color="var(--primary)" />
            <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>Fast carbon-neutral dispatch</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <ShieldCheck size={20} color="var(--primary)" />
            <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>Encrypted & server-verified checkout</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Sparkles size={20} color="var(--accent)" />
            <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>Small-batch artisan quality</span>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="page-section" style={{ paddingBottom: 24 }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 26 }}>
            <div>
              <h2 className="display-title" style={{ fontSize: '2.3rem', margin: 0 }}>
                Shop by Department
              </h2>
              <p style={{ margin: '4px 0 0', color: 'var(--ink-muted)' }}>
                Four focused categories designed to elevate your daily rituals.
              </p>
            </div>
            <Link to="/shop" className="btn btn-ghost">
              View All <ArrowRight size={16} />
            </Link>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: 20,
            }}
          >
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/shop?category=${cat.slug}`}
                className="card"
                style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}
              >
                <div style={{ aspectRatio: '16 / 10', overflow: 'hidden', background: 'var(--bg-sand)' }}>
                  <img
                    src={cat.image_url}
                    alt={cat.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </div>
                <div style={{ padding: 16 }}>
                  <h3 style={{ margin: '0 0 4px', fontSize: '1.05rem', color: 'var(--primary)' }}>{cat.name}</h3>
                  <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--ink-muted)' }}>{cat.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="page-section">
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 26 }}>
            <div>
              <h2 className="display-title" style={{ fontSize: '2.3rem', margin: 0 }}>
                Featured Signatures
              </h2>
              <p style={{ margin: '4px 0 0', color: 'var(--ink-muted)' }}>
                Customer favorites with enduring materials and clean silhouettes.
              </p>
            </div>
            <Link to="/shop" className="btn btn-outline btn-sm">
              Browse Full Catalog
            </Link>
          </div>

          {loading ? (
            <p style={{ color: 'var(--ink-muted)' }}>Loading curated pieces...</p>
          ) : (
            <div className="grid-products">
              {featured.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
