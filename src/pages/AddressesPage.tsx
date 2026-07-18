import { useNavigate } from "react-router-dom"
import { motion } from "framer-motion"
import { ArrowLeft, MapPin, Plus, CheckCircle2 } from "lucide-react"

const addresses = [
  {
    id: 1,
    name: "Dipanshu Chaubey",
    type: "Home",
    address: "42 Connaught Place, Block A, New Delhi, Delhi 110001",
    phone: "+91 98765 43210",
    active: true
  },
  {
    id: 2,
    name: "Dipanshu Chaubey",
    type: "Work",
    address: "Cyber City, Tower B, Floor 14, Gurugram, Haryana 122002",
    phone: "+91 98765 43210",
    active: false
  }
]

export default function AddressesPage() {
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
          Saved Addresses
        </h1>
        <div style={{ width: 42 }}></div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
        {addresses.map((addr, i) => (
          <motion.div
            key={addr.id}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: i * 0.1,
              type: "spring",
              stiffness: 300,
              damping: 25
            }}
            style={{
              background: "var(--color-bg-secondary)",
              borderRadius: "16px",
              padding: "16px",
              border: addr.active
                ? "1px solid #10b981"
                : "1px solid var(--color-border-light)",
              position: "relative"
            }}
          >
            {addr.active && (
              <CheckCircle2
                size={20}
                color="#10b981"
                style={{ position: "absolute", top: 16, right: 16 }}
              />
            )}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                marginBottom: "8px"
              }}
            >
              <MapPin size={16} color="var(--color-text-secondary)" />
              <span
                style={{
                  fontSize: "13px",
                  fontWeight: 600,
                  color: "var(--color-text-secondary)",
                  textTransform: "uppercase",
                  letterSpacing: 1
                }}
              >
                {addr.type}
              </span>
            </div>
            <h3
              style={{ fontSize: "16px", fontWeight: 600, marginBottom: "4px" }}
            >
              {addr.name}
            </h3>
            <p
              style={{
                fontSize: "14px",
                color: "var(--color-text-secondary)",
                lineHeight: 1.4,
                marginBottom: "8px"
              }}
            >
              {addr.address}
            </p>
            <p style={{ fontSize: "14px", fontWeight: 500 }}>{addr.phone}</p>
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
          Add New Address
        </motion.button>
      </div>
    </div>
  )
}
