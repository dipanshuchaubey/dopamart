import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Package, ArrowRight } from 'lucide-react';
import { useCart } from '../store/CartContext';
import './OrderSuccessPage.css';

function generateOrderId() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = 'DPM-';
  for (let i = 0; i < 5; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

function getDeliveryDate() {
  const date = new Date();
  date.setDate(date.getDate() + 3);
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}

export default function OrderSuccessPage() {
  const navigate = useNavigate();
  const { items, total, clearCart } = useCart();
  const [orderId] = useState(generateOrderId);
  const [deliveryDate] = useState(getDeliveryDate);
  const [showConfetti, setShowConfetti] = useState(true);

  // Store items before clearing cart
  const [orderItems] = useState(items);
  const [orderTotal] = useState(total);

  useEffect(() => {
    clearCart();
    const timer = setTimeout(() => setShowConfetti(false), 4000);
    return () => clearTimeout(timer);
  }, []);

  const confettiColors = ['#f5a623', '#a855f7', '#22c55e', '#3b82f6', '#ef4444', '#ffd07a', '#c084fc', '#4ade80'];

  return (
    <div className="page page-no-nav success-page">
      {/* Confetti */}
      {showConfetti && (
        <div className="success-confetti">
          {Array.from({ length: 40 }).map((_, i) => (
            <motion.div
              key={i}
              className="confetti-particle"
              style={{
                left: `${Math.random() * 100}%`,
                background: confettiColors[i % confettiColors.length],
                width: `${5 + Math.random() * 8}px`,
                height: `${5 + Math.random() * 8}px`,
                borderRadius: Math.random() > 0.5 ? '50%' : '2px',
              }}
              initial={{
                y: -20,
                opacity: 1,
                scale: 1,
                rotate: 0,
              }}
              animate={{
                y: window.innerHeight + 100,
                opacity: [1, 1, 0],
                rotate: Math.random() * 1080 - 540,
                x: Math.random() * 300 - 150,
              }}
              transition={{
                duration: 2.5 + Math.random() * 1.5,
                ease: 'easeIn',
                delay: Math.random() * 0.8,
              }}
            />
          ))}
        </div>
      )}

      {/* Checkmark */}
      <motion.div
        className="success-check-container"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.3 }}
      >
        <div className="success-check-ring">
          <motion.svg
            viewBox="0 0 50 50"
            className="success-check-svg"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
          >
            <motion.circle
              cx="25"
              cy="25"
              r="22"
              fill="none"
              stroke="url(#successGradient)"
              strokeWidth="2.5"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.8, delay: 0.5, ease: 'easeOut' }}
            />
            <motion.path
              d="M15 26 L22 33 L36 19"
              fill="none"
              stroke="url(#successGradient)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.5, delay: 1.2, ease: 'easeOut' }}
            />
            <defs>
              <linearGradient id="successGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#22c55e" />
                <stop offset="100%" stopColor="#06b6d4" />
              </linearGradient>
            </defs>
          </motion.svg>
        </div>
      </motion.div>

      {/* Title */}
      <motion.h1
        className="success-title"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.5, type: 'spring', stiffness: 200, damping: 20 }}
      >
        Order Placed! 🎉
      </motion.h1>

      <motion.p
        className="success-subtitle"
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.7 }}
      >
        Your order has been confirmed and will be shipped shortly.
      </motion.p>

      {/* Order Info Card */}
      <motion.div
        className="success-order-card"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.9, type: 'spring', stiffness: 200, damping: 20 }}
      >
        <div className="success-order-row">
          <span className="success-order-label">Order ID</span>
          <span className="success-order-value success-order-id">{orderId}</span>
        </div>
        <div className="success-order-row">
          <span className="success-order-label">Total Amount</span>
          <span className="success-order-value">₹{orderTotal.toLocaleString()}</span>
        </div>
        <div className="success-order-row">
          <span className="success-order-label">Estimated Delivery</span>
          <span className="success-order-value">{deliveryDate}</span>
        </div>
      </motion.div>

      {/* Items preview */}
      {orderItems.length > 0 && (
        <motion.div
          className="success-items"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 2.1 }}
        >
          <h3 className="success-items-title">
            <Package size={16} />
            Your Items
          </h3>
          <div className="success-items-grid">
            {orderItems.map((item, i) => (
              <motion.div
                key={item.product.id}
                className="success-item-bubble"
                style={{ background: item.product.gradient }}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{
                  type: 'spring',
                  stiffness: 300,
                  damping: 15,
                  delay: 2.3 + i * 0.1,
                }}
              >
                <span className="success-item-emoji">{item.product.emoji}</span>
                {item.quantity > 1 && (
                  <span className="success-item-qty">×{item.quantity}</span>
                )}
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Continue Shopping */}
      <motion.button
        className="success-continue-btn"
        whileTap={{ scale: 0.97 }}
        onClick={() => navigate('/')}
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 2.5 }}
      >
        <span>Continue Shopping</span>
        <ArrowRight size={18} />
      </motion.button>

      {/* Subtle message */}
      <motion.p
        className="success-dopamine-msg"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 3 }}
      >
        Feels good, doesn't it? 😌✨
      </motion.p>
    </div>
  );
}
