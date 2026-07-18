import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Moon, Sun, Bell, Shield, ChevronRight } from 'lucide-react';
import { useTheme } from '../store/ThemeContext';

export default function SettingsPage() {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="page page-no-nav" style={{ paddingBottom: '100px' }}>
      <div className="product-topbar" style={{ position: 'sticky', top: 0, zIndex: 60, display: 'flex', alignItems: 'center', marginBottom: 'var(--space-4)', background: 'var(--color-bg-primary)', margin: 'calc(-1 * var(--safe-area-top)) calc(-1 * var(--page-padding)) 0', padding: 'calc(var(--space-2) + var(--safe-area-top)) var(--page-padding) var(--space-2)' }}>
        <motion.button
          type="button"
          className="product-topbar-btn"
          whileTap={{ scale: 0.9 }}
          onClick={() => navigate('/profile')}
        >
          <ArrowLeft size={20} />
        </motion.button>
        <h1 style={{ marginLeft: '16px', fontSize: '18px', fontWeight: 'bold' }}>Settings</h1>
        <div style={{ width: 42 }}></div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ padding: '16px', background: 'var(--color-bg-secondary)', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', border: '1px solid var(--color-border-light)' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: 40, height: 40, borderRadius: '10px', background: 'var(--color-bg-tertiary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {theme === 'dark' ? <Moon size={20} /> : <Sun size={20} />}
            </div>
            <div>
              <p style={{ fontWeight: 600 }}>Theme</p>
              <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>{theme === 'dark' ? 'Dark Mode' : 'Light Mode'}</p>
            </div>
          </div>
          
          <div 
            onClick={toggleTheme}
            style={{ 
              width: 50, height: 28, borderRadius: 14, 
              background: theme === 'dark' ? '#10b981' : 'var(--color-bg-tertiary)', 
              position: 'relative', cursor: 'pointer', transition: 'background 0.3s' 
            }}
          >
            <motion.div 
              layout
              style={{ width: 22, height: 22, borderRadius: 11, background: '#fff', position: 'absolute', top: 3, left: theme === 'dark' ? 25 : 3, boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}
            />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          style={{ padding: '16px', background: 'var(--color-bg-secondary)', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', border: '1px solid var(--color-border-light)' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: 40, height: 40, borderRadius: '10px', background: 'var(--color-bg-tertiary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Bell size={20} />
            </div>
            <div>
              <p style={{ fontWeight: 600 }}>Notifications</p>
              <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>Push, SMS, Email</p>
            </div>
          </div>
          <ChevronRight size={20} color="var(--color-text-tertiary)" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          style={{ padding: '16px', background: 'var(--color-bg-secondary)', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', border: '1px solid var(--color-border-light)' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: 40, height: 40, borderRadius: '10px', background: 'var(--color-bg-tertiary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Shield size={20} />
            </div>
            <div>
              <p style={{ fontWeight: 600 }}>Privacy & Security</p>
              <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>Biometrics, Data</p>
            </div>
          </div>
          <ChevronRight size={20} color="var(--color-text-tertiary)" />
        </motion.div>
      </div>
    </div>
  );
}
