import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import type { Product } from '../api/types';
import { useWishlist } from '../store/WishlistContext';
import './ProductCard.css';

interface ProductCardProps {
  product: Product;
  index: number;
}

export default function ProductCard({ product, index }: ProductCardProps) {
  const navigate = useNavigate();
  const { toggleWishlist, isInWishlist } = useWishlist();

  const isLiked = isInWishlist(product.id);

  return (
    <motion.div
      className="product-card"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        type: 'spring',
        stiffness: 300,
        damping: 24,
        delay: index * 0.06,
      }}
      whileTap={{ scale: 0.97 }}
      onClick={() => navigate(`/product/${product.id}`)}
    >
      {/* Image Area */}
      <div
        className="product-card-image"
        style={{ background: product.gradient }}
      >
        {product.image_url ? (
          <img src={product.image_url} alt={product.name} className="product-card-img" />
        ) : (
          <span className="product-card-emoji">{product.emoji}</span>
        )}

        {product.badge && (
          <span className={`product-card-badge badge-${product.badge.toLowerCase()}`}>
            {product.badge}
          </span>
        )}

        <motion.button
          className={`product-card-heart ${isLiked ? 'product-card-heart--active' : ''}`}
          whileTap={{ scale: 1.3 }}
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
        >
          <Heart size={16} fill={isLiked ? '#ef4444' : 'none'} strokeWidth={2} />
        </motion.button>
      </div>

      {/* Info */}
      <div className="product-card-info">
        <p className="product-card-brand">{product.brand}</p>
        <h3 className="product-card-name">{product.name}</h3>
        <div className="product-card-pricing">
          <span className="product-card-price">₹{product.price.toLocaleString()}</span>
          <span className="product-card-original">₹{product.original_price.toLocaleString()}</span>
          <span className="product-card-discount">-{product.discount}%</span>
        </div>
        <div className="product-card-rating">
          <span className="product-card-star">★</span>
          <span>{product.rating}</span>
          <span className="product-card-reviews">({product.review_count.toLocaleString()})</span>
        </div>
      </div>
    </motion.div>
  );
}
