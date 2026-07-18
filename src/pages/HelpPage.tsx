import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, MessageCircle, Mail, FileText, ChevronRight } from 'lucide-react';

const faqs = [
  { q: 'How do I track my order?', a: 'Go to Profile > My Orders to view live tracking information.' },
  { q: 'What is the return policy?', a: 'We offer a 30-day return policy for all unused items.' },
  { q: 'How do I apply a coupon?', a: 'You can apply any valid coupon code at the Cart page before checkout.' }
];

export default function HelpPage() {
  const navigate = useNavigate();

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
        <h1 style={{ marginLeft: '16px', fontSize: '18px', fontWeight: 'bold' }}>Help & Support</h1>
        <div style={{ width: 42 }}></div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        <section>
          <h2 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '12px', color: 'var(--color-text-secondary)' }}>Contact Us</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <motion.div whileTap={{ scale: 0.98 }} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '16px', background: 'var(--color-bg-secondary)', borderRadius: '16px', border: '1px solid var(--color-border-light)' }}>
              <div style={{ width: 40, height: 40, borderRadius: '10px', background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><MessageCircle size={20} /></div>
              <div style={{ flex: 1 }}>
                <p style={{ fontWeight: 600 }}>Live Chat</p>
                <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>Typically replies in 2-3 mins</p>
              </div>
              <ChevronRight size={20} color="var(--color-text-tertiary)" />
            </motion.div>
            
            <motion.div whileTap={{ scale: 0.98 }} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '16px', background: 'var(--color-bg-secondary)', borderRadius: '16px', border: '1px solid var(--color-border-light)' }}>
              <div style={{ width: 40, height: 40, borderRadius: '10px', background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Mail size={20} /></div>
              <div style={{ flex: 1 }}>
                <p style={{ fontWeight: 600 }}>Email Support</p>
                <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>support@dopamart.com</p>
              </div>
              <ChevronRight size={20} color="var(--color-text-tertiary)" />
            </motion.div>
          </div>
        </section>

        <section>
          <h2 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '12px', color: 'var(--color-text-secondary)' }}>FAQs</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {faqs.map((faq, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} style={{ padding: '16px', background: 'var(--color-bg-secondary)', borderRadius: '16px', border: '1px solid var(--color-border-light)' }}>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <FileText size={20} color="var(--color-text-secondary)" style={{ flexShrink: 0 }} />
                  <div>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '6px' }}>{faq.q}</h3>
                    <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>{faq.a}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
