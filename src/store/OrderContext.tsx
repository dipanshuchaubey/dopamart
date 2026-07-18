import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode
} from "react"
import {
  isPermissionGranted,
  requestPermission,
  sendNotification
} from "@tauri-apps/plugin-notification"
import type { CartItem } from "./CartContext"

export interface Order {
  id: string
  date: string
  status: "Processing" | "Delivered" | "Cancelled"
  total: number
  items: CartItem[]
}

interface OrderContextValue {
  orders: Order[]
  addOrder: (order: Omit<Order, "id" | "date" | "status">) => void
}

const OrderContext = createContext<OrderContextValue | null>(null)

export function useOrders() {
  const ctx = useContext(OrderContext)
  if (!ctx) throw new Error("useOrders must be used within OrderProvider")
  return ctx
}

async function fireOrderNotification(orderId: string, total: number) {
  try {
    let granted = await isPermissionGranted()
    if (!granted) {
      const permission = await requestPermission()
      granted = permission === "granted"
    }
    if (granted) {
      sendNotification({
        title: "🛍️ Order Placed Successfully!",
        body: `Your order #${orderId} for ₹${total.toLocaleString()} is confirmed and being processed.`,
        icon: "ic_notification"
      })
    }
  } catch (e) {
    // Notifications may not be supported in web/desktop preview — fail silently
    console.warn("Notification not sent:", e)
  }
}

export function OrderProvider({ children }: { children: ReactNode }) {
  const [orders, setOrders] = useState<Order[]>(() => {
    try {
      const saved = localStorage.getItem("dopamart-orders")
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed)) return parsed
      }
    } catch (e) {
      console.error("Failed to parse orders", e)
    }
    return []
  })

  useEffect(() => {
    try {
      localStorage.setItem("dopamart-orders", JSON.stringify(orders))
    } catch (e) {
      console.error("Failed to save orders", e)
    }
  }, [orders])

  const addOrder = (orderData: Omit<Order, "id" | "date" | "status">) => {
    const newOrder: Order = {
      ...orderData,
      id: `ORD-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
      date: new Date().toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric"
      }),
      status: "Processing"
    }
    setOrders(prev => [newOrder, ...prev])
    fireOrderNotification(newOrder.id, newOrder.total)
  }

  return (
    <OrderContext.Provider value={{ orders, addOrder }}>
      {children}
    </OrderContext.Provider>
  )
}
