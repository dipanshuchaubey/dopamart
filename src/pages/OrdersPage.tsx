import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Package, Clock, CheckCircle2, ShoppingBag } from 'lucide-react';
import { useOrders } from '../store/OrderContext';

export default function OrdersPage() {
  const navigate = useNavigate();
  const { orders, loading } = useOrders();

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
        <h1 style={{ marginLeft: '16px', fontSize: '18px', fontWeight: 'bold' }}>My Orders</h1>
        <div style={{ width: 42 }}></div>
      </div>

      {loading ? (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
          <p>Loading...</p>
        </div>
      ) : orders.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60vh', textAlign: 'center', color: 'var(--color-text-tertiary)' }}
        >
          <ShoppingBag size={48} style={{ marginBottom: '16px', opacity: 0.5 }} />
          <p>You haven't placed any orders yet.</p>
        </motion.div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {orders.map((order, i) => (
            <motion.div
              key={order.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1, type: 'spring', stiffness: 300, damping: 25 }}
              style={{ background: 'var(--color-bg-secondary)', borderRadius: '16px', padding: '16px', border: '1px solid var(--color-border-light)' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Package size={16} color="var(--color-text-tertiary)" />
                  <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-text-tertiary)' }}>{order.order_code}</span>
                </div>
                <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>
                  {new Date(order.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                </span>
              </div>

              {/* Display items */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '12px' }}>
                {order.items.slice(0, 2).map((item, idx) => (
                  <h3 key={idx} style={{ fontSize: '15px', fontWeight: 500, color: 'var(--color-text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {item.quantity}x {item.name}
                  </h3>
                ))}
                {order.items.length > 2 && (
                  <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>+ {order.items.length - 2} more items</p>
                )}
              </div>

              <p style={{ fontSize: '16px', fontWeight: 700, color: '#10b981', marginBottom: '16px' }}>₹{order.total.toLocaleString()}</p>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px', background: 'var(--color-bg-tertiary)', borderRadius: '8px' }}>
                {order.status === 'Processing' ? <Clock size={16} color="#f5a623" /> : <CheckCircle2 size={16} color="#10b981" />}
                <span style={{ fontSize: '14px', fontWeight: 500 }}>{order.status}</span>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
