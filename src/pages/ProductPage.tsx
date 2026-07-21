import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { motion, AnimatePresence } from "framer-motion"
import {
  ArrowLeft,
  Heart,
  Star,
  ShoppingBag,
  Share2,
  ArrowRight
} from "lucide-react"
import { getProduct } from "../api/client"
import type { Product } from "../api/types"
import { useCart } from "../store/CartContext"
import { useToast } from "../components/Toast"
import { useWishlist } from "../store/WishlistContext"
import "./ProductPage.css"

export default function ProductPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { addToCart } = useCart()
  const { showToast } = useToast()
  const { toggleWishlist, isInWishlist } = useWishlist()

  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedColor, setSelectedColor] = useState(0)
  const [selectedSize, setSelectedSize] = useState(0)
  const [added, setAdded] = useState(false)
  const [showConfetti, setShowConfetti] = useState(false)

  useEffect(() => {
    if (!id) return
    getProduct(id)
      .then(setProduct)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return (
      <div className="page page-no-nav">
        <p>Loading...</p>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="page page-no-nav">
        <p>Product not found</p>
      </div>
    )
  }

  const colors = (product.colors as string[]) || []
  const sizes = (product.sizes as string[]) || []
  const isLiked = isInWishlist(product.id)

  const handleAddToCart = async () => {
    if (added) {
      navigate("/cart")
      return
    }

    await addToCart(
      product.id,
      colors[selectedColor] || "",
      sizes[selectedSize] || ""
    )
    setAdded(true)
    setShowConfetti(true)
    showToast(`${product.name} added to cart!`)

    setTimeout(() => setShowConfetti(false), 1500)
  }

  return (
    <motion.div
      className="page page-no-nav product-page"
      initial={{ opacity: 0, x: 30 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -30 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
    >
      {/* Top Bar */}
      <div className="product-topbar">
        <motion.button
          type="button"
          className="product-topbar-btn"
          whileTap={{ scale: 0.9 }}
          onClick={() => navigate("/")}
        >
          <ArrowLeft size={20} />
        </motion.button>
        <div className="product-topbar-right">
          <motion.button
            type="button"
            className="product-topbar-btn"
            whileTap={{ scale: 0.9 }}
            onClick={() => {
              if (navigator.share) {
                navigator.share({
                  title: product.name,
                  text: `Check out ${product.name} by ${product.brand}!`
                })
              }
            }}
          >
            <Share2 size={20} />
          </motion.button>
          <motion.button
            type="button"
            className={`product-topbar-btn ${isLiked ? "product-topbar-btn--liked" : ""}`}
            whileTap={{ scale: 0.9 }}
            onClick={() => toggleWishlist(product.id)}
          >
            <Heart size={20} fill={isLiked ? "#ef4444" : "none"} />
          </motion.button>
        </div>
      </div>

      {/* Hero Image */}
      <motion.div
        className="product-hero"
        style={{ background: product.gradient }}
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 20 }}
      >
        {product.image_url ? (
          <img src={product.image_url} alt={product.name} className="product-hero-img" />
        ) : (
          <motion.span
            className="product-hero-emoji"
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          >
            {product.emoji}
          </motion.span>
        )}
        {product.badge && (
          <span
            className={`product-hero-badge badge-${product.badge.toLowerCase()}`}
          >
            {product.badge}
          </span>
        )}

        {/* Confetti */}
        <AnimatePresence>
          {showConfetti && (
            <div className="confetti-container">
              {Array.from({ length: 20 }).map((_, i) => (
                <motion.div
                  key={i}
                  className="confetti-piece"
                  style={{
                    left: `${Math.random() * 100}%`,
                    background: [
                      "#f5a623",
                      "#a855f7",
                      "#22c55e",
                      "#3b82f6",
                      "#ef4444",
                      "#ffd07a"
                    ][i % 6],
                    width: `${6 + Math.random() * 6}px`,
                    height: `${6 + Math.random() * 6}px`,
                    borderRadius: Math.random() > 0.5 ? "50%" : "2px"
                  }}
                  initial={{ y: 0, opacity: 1, scale: 1, rotate: 0 }}
                  animate={{
                    y: 300 + Math.random() * 200,
                    opacity: 0,
                    scale: 0,
                    rotate: Math.random() * 720 - 360,
                    x: Math.random() * 200 - 100
                  }}
                  exit={{ opacity: 0 }}
                  transition={{
                    duration: 1 + Math.random() * 0.5,
                    ease: "easeOut",
                    delay: Math.random() * 0.2
                  }}
                />
              ))}
            </div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Product Info */}
      <div className="product-info-section">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            delay: 0.15,
            type: "spring",
            stiffness: 300,
            damping: 25
          }}
        >
          <p className="product-brand">{product.brand}</p>
          <h1 className="product-name">{product.name}</h1>

          {/* Rating */}
          <div className="product-rating">
            <div className="product-stars">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  size={14}
                  fill={i < Math.floor(product.rating) ? "#f5a623" : "none"}
                  stroke={
                    i < Math.floor(product.rating)
                      ? "#f5a623"
                      : "rgba(255,255,255,0.2)"
                  }
                />
              ))}
            </div>
            <span className="product-rating-text">{product.rating}</span>
            <span className="product-review-count">
              ({product.review_count.toLocaleString()} reviews)
            </span>
          </div>

          {/* Price */}
          <div className="product-price-row">
            <span className="product-price">₹{product.price.toLocaleString()}</span>
            <span className="product-original-price">
              ₹{product.original_price.toLocaleString()}
            </span>
            <span className="product-discount-badge">
              -{product.discount}% OFF
            </span>
          </div>
        </motion.div>

        {/* Colors */}
        {colors.length > 0 && (
          <motion.div
            className="product-option-section"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: 0.25,
              type: "spring",
              stiffness: 300,
              damping: 25
            }}
          >
            <h3 className="product-option-title">Color</h3>
            <div className="product-option-pills">
              {colors.map((color, i) => (
                <motion.button
                  key={color}
                  className={`option-pill ${selectedColor === i ? "option-pill--active" : ""}`}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSelectedColor(i)}
                >
                  {color}
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}

        {/* Sizes */}
        {sizes.length > 1 && (
          <motion.div
            className="product-option-section"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: 0.3,
              type: "spring",
              stiffness: 300,
              damping: 25
            }}
          >
            <h3 className="product-option-title">Size</h3>
            <div className="product-option-pills">
              {sizes.map((size, i) => (
                <motion.button
                  key={size}
                  className={`option-pill ${selectedSize === i ? "option-pill--active" : ""}`}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSelectedSize(i)}
                >
                  {size}
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}

        {/* Description */}
        <motion.div
          className="product-description"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            delay: 0.35,
            type: "spring",
            stiffness: 300,
            damping: 25
          }}
        >
          <h3 className="product-option-title">Description</h3>
          <p className="product-description-text">{product.description}</p>
        </motion.div>

        {/* Delivery Info */}
        <motion.div
          className="product-delivery"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            delay: 0.4,
            type: "spring",
            stiffness: 300,
            damping: 25
          }}
        >
          <div className="delivery-item">
            <span className="delivery-icon">🚚</span>
            <div>
              <p className="delivery-title">Free Delivery</p>
              <p className="delivery-sub">Arrives in 2-3 days</p>
            </div>
          </div>
          <div className="delivery-item">
            <span className="delivery-icon">↩️</span>
            <div>
              <p className="delivery-title">Easy Returns</p>
              <p className="delivery-sub">30-day return policy</p>
            </div>
          </div>
          <div className="delivery-item">
            <span className="delivery-icon">✅</span>
            <div>
              <p className="delivery-title">Authenticity Guaranteed</p>
              <p className="delivery-sub">100% genuine products</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Bottom CTA */}
      <div className="product-bottom-cta">
        <div className="product-bottom-price">
          <span className="product-bottom-label">Total Price</span>
          <span className="product-bottom-amount">₹{product.price.toLocaleString()}</span>
        </div>
        <motion.button
          className={`product-add-btn ${added ? "product-add-btn--added" : ""}`}
          whileTap={!added ? { scale: 0.96 } : undefined}
          onClick={handleAddToCart}
        >
          <AnimatePresence mode="wait">
            {added ? (
              <motion.span
                key="added"
                className="add-btn-content"
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.5, opacity: 0 }}
                transition={{ type: "spring", stiffness: 400, damping: 15 }}
              >
                Go to Cart
                <ArrowRight size={18} strokeWidth={3} />
              </motion.span>
            ) : (
              <motion.span
                key="add"
                className="add-btn-content"
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.5, opacity: 0 }}
                transition={{ type: "spring", stiffness: 400, damping: 15 }}
              >
                <ShoppingBag size={18} />
                Add to Cart
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </div>
    </motion.div>
  )
}
