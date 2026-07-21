import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, MapPin, CreditCard, Smartphone, Shield, ChevronRight } from 'lucide-react';
import { useCart } from '../store/CartContext';
import { useOrders } from '../store/OrderContext';
import './CheckoutPage.css';

const paymentMethods = [
  { id: 'visa', name: 'Visa •••• 4242', sub: 'Expires 12/28', icon: '💳' },
  { id: 'apple', name: 'Apple Pay', sub: 'Pay with Face ID', icon: '🍎' },
  { id: 'google', name: 'Google Pay', sub: 'dipanshu@gmail.com', icon: '🅶' },
];

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { items, subtotal, savings, couponDiscount, total, refreshCart } = useCart();
  const { addOrder } = useOrders();
  const [selectedPayment, setSelectedPayment] = useState('visa');
  const [processing, setProcessing] = useState(false);

  if (items.length === 0 && !processing) {
    navigate('/cart');
    return null;
  }

  const handlePlaceOrder = async () => {
    setProcessing(true);
    try {
      await addOrder([...items], total);
      await refreshCart();
      navigate('/order-success');
    } catch (e) {
      console.error("Failed to place order", e);
      setProcessing(false);
    }
  };

  return (
    <div className="page page-no-nav checkout-page">
      <AnimatePresence>
        {processing && (
          <motion.div
            className="processing-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="processing-content"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            >
              <div className="processing-spinner">
                <div className="spinner-ring" />
              </div>
              <h2 className="processing-title">Processing your order</h2>
              <p className="processing-sub">Please wait while we confirm your payment...</p>
              <div className="processing-dots">
                {[0, 1, 2].map(i => (
                  <motion.div
                    key={i}
                    className="processing-dot"
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
                  />
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="checkout-header">
        <motion.button className="checkout-back-btn" whileTap={{ scale: 0.9 }} onClick={() => navigate('/cart')}>
          <ArrowLeft size={20} />
        </motion.button>
        <h1 className="checkout-title">Checkout</h1>
        <div style={{ width: 42 }} />
      </div>

      {/* Delivery Address */}
      <motion.div
        className="checkout-section"
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <div className="checkout-section-header">
          <h3 className="checkout-section-title">
            <MapPin size={16} />
            Delivery Address
          </h3>
          <button className="checkout-change-btn">Change</button>
        </div>
        <div className="address-card">
          <p className="address-name">Dipanshu Chaubey</p>
          <p className="address-line">42 Connaught Place, Block A</p>
          <p className="address-line">New Delhi, Delhi 110001</p>
          <p className="address-phone">+91 98765 43210</p>
        </div>
      </motion.div>

      {/* Payment Method */}
      <motion.div
        className="checkout-section"
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <div className="checkout-section-header">
          <h3 className="checkout-section-title">
            <CreditCard size={16} />
            Payment Method
          </h3>
        </div>
        <div className="payment-methods">
          {paymentMethods.map(method => (
            <motion.button
              key={method.id}
              className={`payment-card ${selectedPayment === method.id ? 'payment-card--selected' : ''}`}
              whileTap={{ scale: 0.98 }}
              onClick={() => setSelectedPayment(method.id)}
            >
              <span className="payment-icon">{method.icon}</span>
              <div className="payment-info">
                <p className="payment-name">{method.name}</p>
                <p className="payment-sub">{method.sub}</p>
              </div>
              <div className={`payment-radio ${selectedPayment === method.id ? 'payment-radio--active' : ''}`}>
                {selectedPayment === method.id && (
                  <motion.div
                    className="payment-radio-dot"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 15 }}
                  />
                )}
              </div>
            </motion.button>
          ))}
        </div>
      </motion.div>

      {/* Order Summary */}
      <motion.div
        className="checkout-section"
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <div className="checkout-section-header">
          <h3 className="checkout-section-title">
            <Smartphone size={16} />
            Order Summary
          </h3>
          <span className="checkout-item-count">{items.length} items</span>
        </div>

        {/* Mini item list */}
        <div className="checkout-items-mini">
          {items.map(item => (
            <div key={item.id} className="checkout-mini-item">
              <div className="checkout-mini-image" style={{ background: item.gradient }}>
                {item.image_url ? (
                  <img src={item.image_url} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <span>{item.emoji}</span>
                )}
              </div>
              <div className="checkout-mini-info">
                <p className="checkout-mini-name">{item.name}</p>
                <p className="checkout-mini-qty">Qty: {item.quantity}</p>
              </div>
              <span className="checkout-mini-price">₹{(item.price * item.quantity).toLocaleString()}</span>
            </div>
          ))}
        </div>

        {/* Totals */}
        <div className="checkout-totals">
          <div className="checkout-total-row">
            <span>Subtotal</span>
            <span>₹{subtotal.toLocaleString()}</span>
          </div>
          <div className="checkout-total-row checkout-total-row--green">
            <span>Savings</span>
            <span>-₹{(savings + couponDiscount).toLocaleString()}</span>
          </div>
          <div className="checkout-total-row">
            <span>Delivery</span>
            <span className="checkout-free">FREE</span>
          </div>
          <div className="checkout-divider" />
          <div className="checkout-total-row checkout-total-row--final">
            <span>Total</span>
            <span>₹{total.toLocaleString()}</span>
          </div>
        </div>
      </motion.div>

      {/* Secure Badge */}
      <motion.div
        className="checkout-secure"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
      >
        <Shield size={14} />
        <span>Secured by 256-bit SSL encryption</span>
      </motion.div>

      {/* Place Order */}
      <motion.button
        className="checkout-place-btn"
        whileTap={{ scale: 0.97 }}
        onClick={handlePlaceOrder}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <span>Place Order</span>
        <ChevronRight size={18} />
      </motion.button>
    </div>
  );
}
