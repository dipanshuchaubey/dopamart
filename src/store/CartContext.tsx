import {
  createContext,
  useContext,
  useReducer,
  useEffect,
  type ReactNode
} from "react"
import type { Product } from "../data/products"

/* ── Types ── */
export interface CartItem {
  product: Product
  quantity: number
  selectedColor: string
  selectedSize: string
}

interface CartState {
  items: CartItem[]
  couponApplied: boolean
}

type CartAction =
  | { type: "ADD_TO_CART"; product: Product; color: string; size: string }
  | { type: "REMOVE_FROM_CART"; productId: string }
  | { type: "UPDATE_QUANTITY"; productId: string; quantity: number }
  | { type: "APPLY_COUPON" }
  | { type: "CLEAR_CART" }
  | { type: "LOAD_CART"; state: CartState }

interface CartContextValue extends CartState {
  addToCart: (product: Product, color: string, size: string) => void
  removeFromCart: (productId: string) => void
  updateQuantity: (productId: string, quantity: number) => void
  applyCoupon: () => void
  clearCart: () => void
  totalItems: number
  subtotal: number
  savings: number
  couponDiscount: number
  total: number
}

/* ── Reducer ── */
function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "ADD_TO_CART": {
      const existingIndex = state.items.findIndex(
        item => item.product.id === action.product.id
      )
      if (existingIndex >= 0) {
        const newItems = [...state.items]
        newItems[existingIndex] = {
          ...newItems[existingIndex],
          quantity: newItems[existingIndex].quantity + 1
        }
        return { ...state, items: newItems }
      }
      return {
        ...state,
        items: [
          ...state.items,
          {
            product: action.product,
            quantity: 1,
            selectedColor: action.color,
            selectedSize: action.size
          }
        ]
      }
    }

    case "REMOVE_FROM_CART":
      return {
        ...state,
        items: state.items.filter(item => item.product.id !== action.productId)
      }

    case "UPDATE_QUANTITY": {
      if (action.quantity <= 0) {
        return {
          ...state,
          items: state.items.filter(
            item => item.product.id !== action.productId
          )
        }
      }
      return {
        ...state,
        items: state.items.map(item =>
          item.product.id === action.productId
            ? { ...item, quantity: action.quantity }
            : item
        )
      }
    }

    case "APPLY_COUPON":
      return { ...state, couponApplied: true }

    case "CLEAR_CART":
      return { items: [], couponApplied: false }

    case "LOAD_CART":
      return action.state

    default:
      return state
  }
}

/* ── Context ── */
const CartContext = createContext<CartContextValue | null>(null)

const STORAGE_KEY = "dopamart-cart"

function loadCart(): CartState {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) return JSON.parse(stored)
  } catch {
    /* ignore */
  }
  return { items: [], couponApplied: false }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, null, loadCart)

  // Persist to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state])

  const totalItems = state.items.reduce((sum, item) => sum + item.quantity, 0)
  const subtotal = state.items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  )
  const savings = state.items.reduce(
    (sum, item) =>
      sum + (item.product.originalPrice - item.product.price) * item.quantity,
    0
  )
  const couponDiscount = state.couponApplied ? Math.round(subtotal * 0.1) : 0
  const total = subtotal - couponDiscount

  const value: CartContextValue = {
    ...state,
    addToCart: (product, color, size) =>
      dispatch({ type: "ADD_TO_CART", product, color, size }),
    removeFromCart: productId =>
      dispatch({ type: "REMOVE_FROM_CART", productId }),
    updateQuantity: (productId, quantity) =>
      dispatch({ type: "UPDATE_QUANTITY", productId, quantity }),
    applyCoupon: () => dispatch({ type: "APPLY_COUPON" }),
    clearCart: () => dispatch({ type: "CLEAR_CART" }),
    totalItems,
    subtotal,
    savings,
    couponDiscount,
    total
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext)
  if (!context) throw new Error("useCart must be used within CartProvider")
  return context
}
