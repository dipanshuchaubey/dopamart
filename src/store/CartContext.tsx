import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode
} from "react"
import * as api from "../api/client"
import type { CartItem as ApiCartItem } from "../api/types"
import { useAuth } from "./AuthContext"

export type CartItem = ApiCartItem

interface CartContextValue {
  items: CartItem[]
  couponApplied: boolean
  addToCart: (productId: string, color: string, size: string) => Promise<void>
  removeFromCart: (itemId: string) => Promise<void>
  updateQuantity: (itemId: string, quantity: number) => Promise<void>
  applyCoupon: () => Promise<void>
  clearCart: () => Promise<void>
  refreshCart: () => Promise<void>
  totalItems: number
  subtotal: number
  savings: number
  couponDiscount: number
  total: number
  loading: boolean
}

const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth()
  const [items, setItems] = useState<CartItem[]>([])
  const [couponApplied, setCouponApplied] = useState(false)
  const [loading, setLoading] = useState(true)

  const refreshCart = useCallback(async () => {
    try {
      const data = await api.getCartItems()
      setItems(data)
      if (data.length > 0) {
        setCouponApplied(data[0]?.coupon_applied ?? false)
      } else {
        setCouponApplied(false)
      }
    } catch (e) {
      console.error("Failed to load cart", e)
    }
  }, [])

  useEffect(() => {
    if (isAuthenticated) {
      setLoading(true)
      refreshCart().finally(() => setLoading(false))
    } else {
      setItems([])
      setCouponApplied(false)
      setLoading(false)
    }
  }, [isAuthenticated, refreshCart])

  const addToCart = async (productId: string, color: string, size: string) => {
    await api.addToCart(productId, color, size)
    await refreshCart()
  }

  const removeFromCart = async (itemId: string) => {
    await api.removeFromCart(itemId)
    await refreshCart()
  }

  const updateQuantity = async (itemId: string, quantity: number) => {
    await api.updateCartItemQuantity(itemId, quantity)
    await refreshCart()
  }

  const applyCoupon = async () => {
    await api.applyCoupon()
    await refreshCart()
  }

  const clearCart = async () => {
    await api.clearCart()
    await refreshCart()
  }

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0)
  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  )
  const savings = items.reduce(
    (sum, item) =>
      sum + (item.original_price - item.price) * item.quantity,
    0
  )
  const couponDiscount = couponApplied ? Math.round(subtotal * 0.1) : 0
  const total = subtotal - couponDiscount

  const value: CartContextValue = {
    items,
    couponApplied,
    addToCart,
    removeFromCart,
    updateQuantity,
    applyCoupon,
    clearCart,
    refreshCart,
    totalItems,
    subtotal,
    savings,
    couponDiscount,
    total,
    loading
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext)
  if (!context) throw new Error("useCart must be used within CartProvider")
  return context
}
