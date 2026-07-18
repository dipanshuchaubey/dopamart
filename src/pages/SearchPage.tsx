import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Search, X } from 'lucide-react';
import { searchProducts } from '../api/client';
import type { Product } from '../api/types';
import ProductCard from '../components/ProductCard';
import './SearchPage.css';

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

  const doSearch = useCallback(async (q: string) => {
    if (!q.trim()) {
      setResults([]);
      return;
    }
    setLoading(true);
    try {
      const data = await searchProducts(q);
      setResults(data);
    } catch (e) {
      console.error('Search failed', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => doSearch(query), 300);
    return () => clearTimeout(timer);
  }, [query, doSearch]);

  return (
    <div className="page">
      {/* Search Header */}
      <motion.div
        className="search-header"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      >
        <h1 className="search-page-title">Search</h1>
      </motion.div>

      <motion.div
        className="search-input-wrap"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, type: 'spring', stiffness: 300, damping: 30 }}
      >
        <Search size={18} className="search-input-icon" />
        <input
          className="search-input-field"
          placeholder="Search products, brands..."
          value={query}
          onChange={e => setQuery(e.target.value)}
          autoFocus
        />
        {query && (
          <motion.button
            className="search-clear-btn"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            whileTap={{ scale: 0.85 }}
            onClick={() => setQuery('')}
          >
            <X size={16} />
          </motion.button>
        )}
      </motion.div>

      {/* Results */}
      {query.trim() === '' ? (
        <motion.div
          className="search-empty"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <span className="search-empty-emoji">🔍</span>
          <p className="search-empty-text">Search for your favorite brands and products</p>
          <div className="search-suggestions">
            {['Nike', 'Apple', 'Gucci', 'Jordan'].map(tag => (
              <motion.button
                key={tag}
                className="search-tag"
                whileTap={{ scale: 0.95 }}
                onClick={() => setQuery(tag)}
              >
                {tag}
              </motion.button>
            ))}
          </div>
        </motion.div>
      ) : loading ? (
        <div className="search-results">
          <p className="search-results-count">Searching...</p>
        </div>
      ) : results.length === 0 ? (
        <motion.div
          className="search-empty"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <span className="search-empty-emoji">😕</span>
          <p className="search-empty-text">No products found for "{query}"</p>
        </motion.div>
      ) : (
        <div className="search-results">
          <p className="search-results-count">{results.length} result{results.length !== 1 ? 's' : ''}</p>
          <div className="product-grid">
            {results.map((product, index) => (
              <ProductCard key={product.id} product={product} index={index} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
