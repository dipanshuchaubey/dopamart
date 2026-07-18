import { useNavigate } from "react-router-dom"
import { motion } from "framer-motion"
import { ArrowLeft, CreditCard, Plus, CheckCircle2 } from "lucide-react"

const payments = [
  { id: 1, type: "Visa", last4: "4242", expiry: "12/28", active: true },
  { id: 2, type: "Mastercard", last4: "8811", expiry: "09/27", active: false }
]

export default function PaymentsPage() {
  const navigate = useNavigate()

  return (
    <div className="page page-no-nav" style={{ paddingBottom: "100px" }}>
      <div
        className="product-topbar"
        style={{
          position: "sticky",
          top: 0,
          zIndex: 60,
          display: "flex",
          alignItems: "center",
          marginBottom: "var(--space-4)",
          background: "var(--color-bg-primary)",
          margin:
            "calc(-1 * var(--safe-area-top)) calc(-1 * var(--page-padding)) 0",
          padding:
            "calc(var(--space-2) + var(--safe-area-top)) var(--page-padding) var(--space-2)"
        }}
      >
        <motion.button
          type="button"
          className="product-topbar-btn"
          whileTap={{ scale: 0.9 }}
          onClick={() => navigate("/profile")}
        >
          <ArrowLeft size={20} />
        </motion.button>
        <h1
          style={{ marginLeft: "16px", fontSize: "18px", fontWeight: "bold" }}
        >
          Payment Methods
        </h1>
        <div style={{ width: 42 }}></div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
        {payments.map((payment, i) => (
          <motion.div
            key={payment.id}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: i * 0.1,
              type: "spring",
              stiffness: 300,
              damping: 25
            }}
            style={{
              background: payment.active
                ? "linear-gradient(135deg, #1e293b, #0f172a)"
                : "var(--color-bg-secondary)",
              borderRadius: "16px",
              padding: "20px",
              border: "1px solid var(--color-border-light)",
              position: "relative",
              color: payment.active ? "#fff" : "inherit"
            }}
          >
            {payment.active && (
              <CheckCircle2
                size={20}
                color="#10b981"
                style={{ position: "absolute", top: 20, right: 20 }}
              />
            )}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                marginBottom: "24px"
              }}
            >
              <div
                style={{
                  width: 48,
                  height: 32,
                  background: "rgba(255,255,255,0.1)",
                  borderRadius: "6px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center"
                }}
              >
                <CreditCard
                  size={20}
                  color={
                    payment.active ? "#fff" : "var(--color-text-secondary)"
                  }
                />
              </div>
              <span style={{ fontSize: "16px", fontWeight: 600 }}>
                {payment.type}
              </span>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-end"
              }}
            >
              <div style={{ fontSize: "20px", letterSpacing: 2 }}>
                •••• •••• •••• {payment.last4}
              </div>
              <div style={{ fontSize: "12px", opacity: 0.7 }}>
                Exp {payment.expiry}
              </div>
            </div>
          </motion.div>
        ))}

        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          whileTap={{ scale: 0.97 }}
          style={{
            width: "100%",
            padding: "16px",
            background: "var(--color-bg-tertiary)",
            borderRadius: "16px",
            border: "1px dashed var(--color-border-strong)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "8px",
            color: "var(--color-text-secondary)",
            fontWeight: 500,
            marginTop: "8px"
          }}
        >
          <Plus size={18} />
          Add New Card
        </motion.button>
      </div>
    </div>
  )
}
