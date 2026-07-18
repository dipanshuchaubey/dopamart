import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { motion, AnimatePresence } from "framer-motion"
import { ArrowLeft, ShoppingBag, Tag, Sparkles } from "lucide-react"
import { useCart } from "../store/CartContext"
import CartItemComp from "../components/CartItem"
import "./CartPage.css"

export default function CartPage() {
  const navigate = useNavigate()
  const {
    items,
    subtotal,
    savings,
    couponApplied,
    couponDiscount,
    total,
    applyCoupon
  } = useCart()
  const [couponCode, setCouponCode] = useState("")
  const [couponError, setCouponError] = useState("")
  const [couponSuccess, setCouponSuccess] = useState(false)

  const handleApplyCoupon = () => {
    if (couponApplied) return
    if (couponCode.toUpperCase() === "DOPAMINE") {
      applyCoupon()
      setCouponSuccess(true)
      setCouponError("")
    } else {
      setCouponError("Invalid coupon code")
      setCouponSuccess(false)
    }
  }

  if (items.length === 0) {
    return (
      <div className="page cart-page">
        <div className="cart-header">
          <motion.button
            className="cart-back-btn"
            whileTap={{ scale: 0.9 }}
            onClick={() => navigate("/")}
          >
            <ArrowLeft size={20} />
          </motion.button>
          <h1 className="cart-title">My Cart</h1>
          <div style={{ width: 42 }} />
        </div>

        <motion.div
          className="cart-empty"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 20 }}
        >
          <motion.div
            className="cart-empty-icon"
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
          >
            <ShoppingBag size={48} strokeWidth={1.2} />
          </motion.div>
          <h2 className="cart-empty-title">Your cart is empty</h2>
          <p className="cart-empty-sub">
            Looks like you haven't added anything yet. Let's fix that!
          </p>
          <motion.button
            className="cart-empty-btn"
            whileTap={{ scale: 0.96 }}
            onClick={() => navigate("/")}
          >
            <Sparkles size={16} />
            Start Shopping
          </motion.button>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="page cart-page">
      {/* Header */}
      <div className="cart-header">
        <motion.button
          className="cart-back-btn"
          whileTap={{ scale: 0.9 }}
          onClick={() => navigate("/")}
        >
          <ArrowLeft size={20} />
        </motion.button>
        <h1 className="cart-title">My Cart</h1>
        <span className="cart-count">{items.length} items</span>
      </div>

      {/* Cart Items */}
      <div className="cart-items">
        <AnimatePresence>
          {items.map((item, index) => (
            <CartItemComp key={item.product.id} item={item} index={index} />
          ))}
        </AnimatePresence>
      </div>

      {/* Coupon */}
      <motion.div
        className="cart-coupon"
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <div className="coupon-input-row">
          <Tag size={16} className="coupon-icon" />
          <input
            className="coupon-input"
            placeholder='Try "DOPAMINE" for 10% off'
            value={couponCode}
            onChange={e => setCouponCode(e.target.value)}
            disabled={couponApplied}
          />
          <motion.button
            className={`coupon-apply-btn ${couponApplied ? "coupon-apply-btn--applied" : ""}`}
            whileTap={!couponApplied ? { scale: 0.95 } : undefined}
            onClick={handleApplyCoupon}
            disabled={couponApplied}
          >
            {couponApplied ? "✓ Applied" : "Apply"}
          </motion.button>
        </div>
        {couponError && <p className="coupon-error">{couponError}</p>}
        {couponSuccess && (
          <motion.p
            className="coupon-success"
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
          >
            🎉 Coupon applied! You saved an extra 10%
          </motion.p>
        )}
      </motion.div>

      {/* Order Summary */}
      <motion.div
        className="cart-summary"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <h3 className="summary-title">Order Summary</h3>

        <div className="summary-row">
          <span className="summary-label">Subtotal</span>
          <span className="summary-value">₹{subtotal.toLocaleString()}</span>
        </div>

        <div className="summary-row summary-row--green">
          <span className="summary-label">Discount</span>
          <span className="summary-value">-₹{savings.toLocaleString()}</span>
        </div>

        {couponApplied && (
          <motion.div
            className="summary-row summary-row--green"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
          >
            <span className="summary-label">Coupon (DOPAMINE)</span>
            <span className="summary-value">
              -₹{couponDiscount.toLocaleString()}
            </span>
          </motion.div>
        )}

        <div className="summary-row">
          <span className="summary-label">Delivery</span>
          <span className="summary-value summary-value--free">FREE</span>
        </div>

        <div className="summary-divider" />

        <div className="summary-row summary-row--total">
          <span className="summary-label">Total</span>
          <span className="summary-value">₹{total.toLocaleString()}</span>
        </div>

        {savings > 0 && (
          <motion.p
            className="summary-savings"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            You're saving ₹{(savings + couponDiscount).toLocaleString()} on this
            order! 🎉
          </motion.p>
        )}
      </motion.div>

      {/* Checkout Button */}
      <motion.button
        className="cart-checkout-btn"
        whileTap={{ scale: 0.97 }}
        onClick={() => navigate("/checkout")}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <span>Proceed to Checkout</span>
        <span className="checkout-amount">₹{total.toLocaleString()}</span>
      </motion.button>
    </div>
  )
}
