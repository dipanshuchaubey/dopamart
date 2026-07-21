import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode
} from "react"
import {
  isPermissionGranted,
  requestPermission,
  sendNotification
} from "@tauri-apps/plugin-notification"
import * as api from "../api/client"
import type { Order, CartItem } from "../api/types"
import { useAuth } from "./AuthContext"

interface OrderContextValue {
  orders: Order[]
  addOrder: (items: CartItem[], total: number) => Promise<void>
  loading: boolean
}

const OrderContext = createContext<OrderContextValue | null>(null)

export function useOrders() {
  const ctx = useContext(OrderContext)
  if (!ctx) throw new Error("useOrders must be used within OrderProvider")
  return ctx
}

async function fireOrderNotification(orderCode: string, total: number) {
  try {
    let granted = await isPermissionGranted()
    if (!granted) {
      const permission = await requestPermission()
      granted = permission === "granted"
    }
    if (granted) {
      sendNotification({
        title: "Order Placed Successfully!",
        body: `Your order #${orderCode} for ₹${total.toLocaleString()} is confirmed and being processed.`,
        icon: "ic_notification"
      })
    }
  } catch (e) {
    console.warn("Notification not sent:", e)
  }
}

export function OrderProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)

  const refreshOrders = useCallback(async () => {
    try {
      const data = await api.getOrders()
      setOrders(data)
    } catch (e) {
      console.error("Failed to load orders", e)
    }
  }, [])

  useEffect(() => {
    if (isAuthenticated) {
      setLoading(true)
      refreshOrders().finally(() => setLoading(false))
    } else {
      setOrders([])
      setLoading(false)
    }
  }, [isAuthenticated, refreshOrders])

  const addOrder = async (items: CartItem[], total: number) => {
    const orderItems = items.map(item => ({
      product_id: item.product_id,
      quantity: item.quantity,
      selected_color: item.selected_color,
      selected_size: item.selected_size,
      price: item.price
    }))

    const order = await api.placeOrder(orderItems, total)
    await refreshOrders()
    fireOrderNotification(order.order_code, order.total)
  }

  return (
    <OrderContext.Provider value={{ orders, addOrder, loading }}>
      {children}
    </OrderContext.Provider>
  )
}
