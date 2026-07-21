import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Package, Heart, MapPin, CreditCard, HelpCircle, LogOut, ChevronRight, Settings } from 'lucide-react';
import { useWishlist } from '../store/WishlistContext';
import { useOrders } from '../store/OrderContext';
import { useAuth } from '../store/AuthContext';
import { getMe } from '../api/client';
import type { UserProfile } from '../api/types';
import './ProfilePage.css';

const menuItems = [
  { icon: Package, label: 'My Orders', sub: 'Track & manage orders', emoji: '📦', path: '/profile/orders' },
  { icon: Heart, label: 'Wishlist', sub: 'Your saved items', emoji: '❤️', path: '/profile/wishlist' },
  { icon: MapPin, label: 'Saved Addresses', sub: '2 addresses', emoji: '📍', path: '/profile/addresses' },
  { icon: CreditCard, label: 'Payment Methods', sub: 'Visa •••• 4242', emoji: '💳', path: '/profile/payments' },
  { icon: Settings, label: 'Settings', sub: 'Notifications, theme', emoji: '⚙️', path: '/profile/settings' },
  { icon: HelpCircle, label: 'Help & Support', sub: 'FAQs, contact us', emoji: '💬', path: '/profile/help' },
];

export default function ProfilePage() {
  const navigate = useNavigate();
  const { wishlistIds } = useWishlist();
  const { orders } = useOrders();
  const { logout } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    getMe()
      .then(setProfile)
      .catch(err => console.warn('Failed to load profile:', err));
  }, []);

  const totalSaved = orders.reduce((acc, order) => acc + Math.round(order.total * 0.15), 0);

  return (
    <div className="page">
      {/* Header */}
      <motion.div
        className="profile-header"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      >
        <h1 className="profile-page-title">Profile</h1>
      </motion.div>

      {/* User Card */}
      <motion.div
        className="profile-card"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1, type: 'spring', stiffness: 300, damping: 25 }}
      >
        <div className="profile-avatar">
          {profile?.picture_url ? (
            <img src={profile.picture_url} alt="Profile" className="profile-avatar-img" />
          ) : (
            <span className="profile-avatar-emoji">😎</span>
          )}
        </div>
        <div className="profile-user-info">
          <h2 className="profile-name">{profile?.name || 'User'}</h2>
          <p className="profile-email">{profile?.email || 'signedin@dopamart.com'}</p>
        </div>
        <div className="profile-stats">
          <div className="profile-stat">
            <span className="profile-stat-num">{orders.length}</span>
            <span className="profile-stat-label">Orders</span>
          </div>
          <div className="profile-stat-divider" />
          <div className="profile-stat">
            <span className="profile-stat-num">{wishlistIds.length}</span>
            <span className="profile-stat-label">Wishlist</span>
          </div>
          <div className="profile-stat-divider" />
          <div className="profile-stat">
            <span className="profile-stat-num">₹{totalSaved}</span>
            <span className="profile-stat-label">Saved</span>
          </div>
        </div>
      </motion.div>

      {/* Menu */}
      <div className="profile-menu">
        {menuItems.map((item, i) => (
          <motion.button
            key={item.label}
            className="profile-menu-item"
            initial={{ opacity: 0, x: -15 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15 + i * 0.05, type: 'spring', stiffness: 300, damping: 25 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate(item.path)}
          >
            <span className="profile-menu-emoji">{item.emoji}</span>
            <div className="profile-menu-text">
              <span className="profile-menu-label">{item.label}</span>
              <span className="profile-menu-sub">{item.sub}</span>
            </div>
            <ChevronRight size={16} className="profile-menu-arrow" />
          </motion.button>
        ))}
      </div>

      {/* Logout */}
      <motion.button
        className="profile-logout"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        whileTap={{ scale: 0.97 }}
        onClick={logout}
      >
        <LogOut size={16} />
        <span>Log Out</span>
      </motion.button>

      {/* Version */}
      <motion.p
        className="profile-version"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
      >
        DopaMart v1.0.0 • Made with ❤️
      </motion.p>
    </div>
  );
}
