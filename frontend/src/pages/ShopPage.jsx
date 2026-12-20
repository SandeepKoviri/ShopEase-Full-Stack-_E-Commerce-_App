import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { apiRequest } from '../api/client';
import ProductCard from '../components/ProductCard';

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const selectedCategory = searchParams.get('category') || 'all';
  const sort = searchParams.get('sort') || 'featured';
  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');

  useEffect(() => {
    apiRequest('/categories').then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (selectedCategory !== 'all') params.set('category', selectedCategory);
    if (sort) params.set('sort', sort);
    const q = searchParams.get('search');
    if (q) params.set('search', q);

    apiRequest(`/products?${params.toString()}`)
      .then((data) => {
        setProducts(data.items || []);
        setTotal(data.total || 0);
      })
      .finally(() => setLoading(false));
  }, [selectedCategory, sort, searchParams]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'all') next.delete(key);
    else next.set(key, value);
    setSearchParams(next);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateParam('search', searchInput.trim());
  };

  return (
    <section className="page-section">
      <div className="container">
        <div style={{ marginBottom: 32 }}>
          <h1 className="display-title" style={{ fontSize: '2.8rem', margin: '0 0 8px' }}>
            The Collection
          </h1>
          <p style={{ margin: 0, color: 'var(--ink-muted)' }}>
            Showing {total} curated {total === 1 ? 'piece' : 'pieces'}
          </p>
        </div>

        {/* Filter Bar */}
        <div
          className="card"
          style={{
            padding: 18,
            marginBottom: 30,
            display: 'flex',
            flexWrap: 'wrap',
            gap: 16,
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <button
              type="button"
              className={`btn btn-sm ${selectedCategory === 'all' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => updateParam('category', 'all')}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className={`btn btn-sm ${selectedCategory === cat.slug ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => updateParam('category', cat.slug)}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
            <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: 8 }}>
              <div style={{ position: 'relative' }}>
                <Search
                  size={16}
                  style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--ink-subtle)' }}
                />
                <input
                  className="input"
                  style={{ paddingLeft: 36, width: 220 }}
                  placeholder="Search products..."
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-outline btn-sm">
                Search
              </button>
            </form>

            <select
              className="select"
              style={{ width: 'auto' }}
              value={sort}
              onChange={(e) => updateParam('sort', e.target.value)}
              aria-label="Sort products"
            >
              <option value="featured">Featured</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
              <option value="newest">Newest</option>
            </select>
          </div>
        </div>

        {loading ? (
          <p style={{ color: 'var(--ink-muted)' }}>Loading collection...</p>
        ) : products.length === 0 ? (
          <div className="card" style={{ padding: 48, textAlign: 'center' }}>
            <h3 style={{ margin: '0 0 8px' }}>No matching pieces found</h3>
            <p style={{ color: 'var(--ink-muted)', margin: '0 0 18px' }}>
              Try clearing your search filter or browsing another department.
            </p>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                setSearchInput('');
                setSearchParams({});
              }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid-products">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
