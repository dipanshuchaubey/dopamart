import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './store/AuthContext';
import { CartProvider } from './store/CartContext';
import { ToastProvider } from './components/Toast';
import { WishlistProvider } from './store/WishlistContext';
import { ThemeProvider } from './store/ThemeContext';
import { OrderProvider } from './store/OrderContext';
import App from './App';
import './styles/global.css';

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <CartProvider>
            <WishlistProvider>
              <OrderProvider>
                <ToastProvider>
                  <App />
                </ToastProvider>
              </OrderProvider>
            </WishlistProvider>
          </CartProvider>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  </React.StrictMode>,
);
