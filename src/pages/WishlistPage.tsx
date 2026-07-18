import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, HeartCrack } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { useWishlist } from '../store/WishlistContext';
import { getProducts } from '../api/client';
import type { Product } from '../api/types';

export default function WishlistPage() {
  const navigate = useNavigate();
  const { wishlistIds, loading: wishlistLoading } = useWishlist();
  const [allProducts, setAllProducts] = useState<Product[]>([]);

  useEffect(() => {
    getProducts().then(setAllProducts).catch(console.error);
  }, []);

  const wishlistedProducts = allProducts.filter(p => wishlistIds.includes(p.id));

  return (
    <div className="page page-no-nav" style={{ paddingBottom: '100px' }}>
      <div className="product-topbar" style={{ position: 'sticky', top: 0, zIndex: 60, display: 'flex', alignItems: 'center', marginBottom: 'var(--space-4)', background: 'var(--color-bg-primary)', margin: 'calc(-1 * var(--safe-area-top)) calc(-1 * var(--page-padding)) 0', padding: 'calc(var(--space-2) + var(--safe-area-top)) var(--page-padding) var(--space-2)' }}>
        <motion.button
          type="button"
          className="product-topbar-btn"
          whileTap={{ scale: 0.9 }}
          onClick={() => navigate('/profile')}
        >
          <ArrowLeft size={20} />
        </motion.button>
        <h1 style={{ marginLeft: '16px', fontSize: '18px', fontWeight: 'bold' }}>Wishlist</h1>
        <div style={{ width: 42 }}></div>
      </div>

      {wishlistLoading ? (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
          <p>Loading...</p>
        </div>
      ) : wishlistedProducts.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60vh', textAlign: 'center', color: 'var(--color-text-tertiary)' }}
        >
          <HeartCrack size={48} style={{ marginBottom: '16px', opacity: 0.5 }} />
          <p>Your wishlist is currently empty.</p>
          <p style={{ fontSize: '14px', marginTop: '8px' }}>Save items you love to find them later!</p>
        </motion.div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 'var(--space-3)' }}>
          {wishlistedProducts.map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} />
          ))}
        </div>
      )}
    </div>
  );
}
