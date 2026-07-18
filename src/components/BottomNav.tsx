import { NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, Search, ShoppingBag, User } from 'lucide-react';
import { useCart } from '../store/CartContext';
import './BottomNav.css';

const navItems = [
  { to: '/', icon: Home, label: 'Home' },
  { to: '/search', icon: Search, label: 'Search' },
  { to: '/cart', icon: ShoppingBag, label: 'Cart' },
  { to: '/profile', icon: User, label: 'Profile' },
];

export default function BottomNav() {
  const location = useLocation();
  const { totalItems } = useCart();

  // Hide on product detail, checkout, and order success pages
  const hideOnPaths = ['/product', '/checkout', '/order-success'];
  
  // Hide on sub-pages but show on the main /profile page
  const shouldHide = hideOnPaths.some(p => location.pathname.startsWith(p)) || 
                     (location.pathname.startsWith('/profile/') && location.pathname !== '/profile');

  if (shouldHide) return null;

  return (
    <nav className="bottom-nav">
      <div className="bottom-nav-inner">
        {navItems.map(item => {
          const isActive =
            item.to === '/'
              ? location.pathname === '/'
              : location.pathname.startsWith(item.to);
          const Icon = item.icon;

          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={`nav-item ${isActive ? 'nav-item--active' : ''}`}
            >
              <div className="nav-item-icon-wrap">
                <Icon size={22} strokeWidth={isActive ? 2.5 : 1.8} />
                {item.label === 'Cart' && totalItems > 0 && (
                  <motion.span
                    className="cart-badge"
                    key={totalItems}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 15 }}
                  >
                    {totalItems > 9 ? '9+' : totalItems}
                  </motion.span>
                )}
              </div>
              <span className="nav-item-label">{item.label}</span>
              {isActive && (
                <motion.div
                  className="nav-indicator"
                  layoutId="nav-indicator"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
