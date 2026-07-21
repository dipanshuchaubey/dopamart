import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { useAuth } from './store/AuthContext';
import SplashPage from './pages/SplashPage';
import LoginPage from './pages/LoginPage';
import BottomNav from './components/BottomNav';
import HomePage from './pages/HomePage';
import SearchPage from './pages/SearchPage';
import ProductPage from './pages/ProductPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import OrderSuccessPage from './pages/OrderSuccessPage';
import ProfilePage from './pages/ProfilePage';
import WishlistPage from './pages/WishlistPage';
import OrdersPage from './pages/OrdersPage';
import AddressesPage from './pages/AddressesPage';
import PaymentsPage from './pages/PaymentsPage';
import SettingsPage from './pages/SettingsPage';
import HelpPage from './pages/HelpPage';

export default function App() {
  const location = useLocation();
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <SplashPage />;
  }

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  return (
    <>
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<HomePage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/product/:id" element={<ProductPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/order-success" element={<OrderSuccessPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/profile/wishlist" element={<WishlistPage />} />
          <Route path="/profile/orders" element={<OrdersPage />} />
          <Route path="/profile/addresses" element={<AddressesPage />} />
          <Route path="/profile/payments" element={<PaymentsPage />} />
          <Route path="/profile/settings" element={<SettingsPage />} />
          <Route path="/profile/help" element={<HelpPage />} />
        </Routes>
      </AnimatePresence>
      <BottomNav />
    </>
  );
}
