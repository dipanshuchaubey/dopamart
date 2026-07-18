import { motion } from 'framer-motion';
import { Minus, Plus, Trash2 } from 'lucide-react';
import type { CartItem as CartItemType } from '../store/CartContext';
import { useCart } from '../store/CartContext';
import './CartItem.css';

interface CartItemProps {
  item: CartItemType;
  index: number;
}

export default function CartItem({ item, index }: CartItemProps) {
  const { updateQuantity, removeFromCart } = useCart();
  const { product, quantity, selectedColor, selectedSize } = item;

  return (
    <motion.div
      className="cart-item"
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40, height: 0, marginBottom: 0 }}
      transition={{
        type: 'spring',
        stiffness: 300,
        damping: 25,
        delay: index * 0.05,
      }}
      layout
    >
      {/* Product image */}
      <div className="cart-item-image" style={{ background: product.gradient }}>
        <span className="cart-item-emoji">{product.emoji}</span>
      </div>

      {/* Info */}
      <div className="cart-item-info">
        <p className="cart-item-brand">{product.brand}</p>
        <h4 className="cart-item-name">{product.name}</h4>
        <p className="cart-item-meta">
          {selectedColor}{selectedSize ? ` · ${selectedSize}` : ''}
        </p>
        <div className="cart-item-bottom">
          <div className="cart-item-pricing">
            <span className="cart-item-price">₹{product.price * quantity}</span>
            {quantity > 1 && (
              <span className="cart-item-unit">₹{product.price} each</span>
            )}
          </div>

          {/* Quantity stepper */}
          <div className="quantity-stepper">
            <motion.button
              className="stepper-btn"
              whileTap={{ scale: 0.85 }}
              onClick={() => {
                if (quantity === 1) removeFromCart(product.id);
                else updateQuantity(product.id, quantity - 1);
              }}
            >
              {quantity === 1 ? <Trash2 size={14} /> : <Minus size={14} />}
            </motion.button>
            <motion.span
              className="stepper-count"
              key={quantity}
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 500, damping: 15 }}
            >
              {quantity}
            </motion.span>
            <motion.button
              className="stepper-btn"
              whileTap={{ scale: 0.85 }}
              onClick={() => updateQuantity(product.id, quantity + 1)}
            >
              <Plus size={14} />
            </motion.button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
