import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Bell, Search, Zap, User } from 'lucide-react';
import { getProducts, getCategories, setAuthToken, getAuthToken } from '../api/client';
import type { Product, Category } from '../api/types';
import ProductCard from '../components/ProductCard';
import SkeletonLoader from '../components/SkeletonLoader';
import { invoke } from '@tauri-apps/api/core';
import './HomePage.css';

export default function HomePage() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [flashTimeLeft, setFlashTimeLeft] = useState(3 * 3600 + 47 * 60);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isSignedIn, setIsSignedIn] = useState(!!getAuthToken());

  useEffect(() => {
    Promise.all([getCategories(), getProducts()])
      .then(([cats, prods]) => {
        setCategories(cats);
        setProducts(prods);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (activeCategory === 'all') return;
    setLoading(true);
    getProducts(activeCategory)
      .then(setProducts)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [activeCategory]);

  // Flash sale countdown
  useEffect(() => {
    const interval = setInterval(() => {
      setFlashTimeLeft(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const [signingIn, setSigningIn] = useState(false);

  const handleSignIn = async () => {
    setSigningIn(true);
    try {
      console.log('[Auth] Calling sign_in_with_google...');
      const token = await invoke<string>('sign_in_with_google', { silent: false });
      console.log('[Auth] Got token:', token ? token.substring(0, 30) + '...' : 'null');
      if (token) {
        setAuthToken(token);
        setIsSignedIn(true);
        alert('Sign in successful!');
      } else {
        alert('Sign in returned empty token');
      }
    } catch (error: any) {
      console.error('[Auth] Sign in failed:', error);
      alert('Sign in failed: ' + (error?.message || error));
    } finally {
      setSigningIn(false);
    }
  };

  const hours = Math.floor(flashTimeLeft / 3600);
  const minutes = Math.floor((flashTimeLeft % 3600) / 60);
  const seconds = flashTimeLeft % 60;

  return (
    <div className="page">
      {/* Header */}
      <motion.header
        className="home-header"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      >
        <div className="home-header-left">
          <h1 className="home-logo">
            <span className="home-logo-dopa">Dopa</span>
            <span className="home-logo-mart">Mart</span>
          </h1>
          <p className="home-subtitle">Feel the rush</p>
        </div>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          {!isSignedIn ? (
            <motion.button 
              className="signin-btn" 
              whileTap={{ scale: 0.9 }}
              onClick={handleSignIn}
              disabled={signingIn}
              style={{ padding: '6px 12px', background: 'var(--primary)', color: '#fff', borderRadius: '8px', fontSize: '12px', fontWeight: 'bold', opacity: signingIn ? 0.6 : 1 }}
            >
              {signingIn ? 'Signing in...' : 'Sign In'}
            </motion.button>
          ) : (
            <motion.div className="user-icon" whileTap={{ scale: 0.9 }}>
              <User size={22} color="var(--primary)" />
            </motion.div>
          )}
          <motion.button className="home-bell" whileTap={{ scale: 0.9 }}>
            <Bell size={22} />
            <span className="home-bell-dot" />
          </motion.button>
        </div>
      </motion.header>

      {/* Search Bar */}
      <motion.div
        className="home-search"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, type: 'spring', stiffness: 300, damping: 30 }}
      >
        <Search size={18} className="home-search-icon" />
        <input
          className="home-search-input"
          placeholder="Search luxury brands..."
          readOnly
        />
      </motion.div>

      {/* Flash Sale Banner */}
      <motion.div
        className="flash-banner"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2, type: 'spring', stiffness: 300, damping: 25 }}
      >
        <div className="flash-banner-bg" />
        <div className="flash-banner-content">
          <div className="flash-banner-left">
            <div className="flash-badge">
              <Zap size={12} fill="currentColor" />
              <span>FLASH SALE</span>
            </div>
            <p className="flash-title">Up to 50% Off</p>
            <p className="flash-subtitle">Premium brands, limited time</p>
          </div>
          <div className="flash-timer">
            <div className="flash-timer-block">
              <span className="flash-timer-num">{String(hours).padStart(2, '0')}</span>
              <span className="flash-timer-label">hrs</span>
            </div>
            <span className="flash-timer-sep">:</span>
            <div className="flash-timer-block">
              <span className="flash-timer-num">{String(minutes).padStart(2, '0')}</span>
              <span className="flash-timer-label">min</span>
            </div>
            <span className="flash-timer-sep">:</span>
            <div className="flash-timer-block">
              <motion.span
                className="flash-timer-num"
                key={seconds}
                initial={{ y: -8, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 400, damping: 20 }}
              >
                {String(seconds).padStart(2, '0')}
              </motion.span>
              <span className="flash-timer-label">sec</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Categories */}
      <div className="home-categories-wrap">
        <div className="home-categories">
          {categories.map(cat => (
            <motion.button
              key={cat.id}
              className={`category-pill ${activeCategory === cat.id ? 'category-pill--active' : ''}`}
              whileTap={{ scale: 0.95 }}
              onClick={() => setActiveCategory(cat.id)}
            >
              <span className="category-pill-emoji">{cat.emoji}</span>
              <span className="category-pill-label">{cat.name}</span>
              {activeCategory === cat.id && (
                <motion.div
                  className="category-pill-bg"
                  layoutId="category-bg"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
            </motion.button>
          ))}
        </div>
      </div>

      {/* Section Title */}
      <div className="home-section-header">
        <h2 className="home-section-title">
          {activeCategory === 'all' ? 'Trending Now' : categories.find(c => c.id === activeCategory)?.name}
        </h2>
        <span className="home-section-count">{products.length} items</span>
      </div>

      {/* Product Grid */}
      {loading ? (
        <SkeletonLoader count={4} />
      ) : (
        <div className="product-grid">
          {products.map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} />
          ))}
        </div>
      )}
    </div>
  );
}
