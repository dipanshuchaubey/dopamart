import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode
} from "react"
import * as api from "../api/client"
import { useAuth } from "./AuthContext"

interface WishlistContextValue {
  wishlistIds: string[]
  toggleWishlist: (productId: string) => Promise<void>
  isInWishlist: (productId: string) => boolean
  loading: boolean
}

const WishlistContext = createContext<WishlistContextValue | null>(null)

export function useWishlist() {
  const ctx = useContext(WishlistContext)
  if (!ctx) throw new Error("useWishlist must be used within WishlistProvider")
  return ctx
}

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth()
  const [wishlistIds, setWishlistIds] = useState<string[]>([])
  const [loading, setLoading] = useState(true)

  const refreshWishlist = useCallback(async () => {
    try {
      const data = await api.getWishlist()
      setWishlistIds(data.map(item => item.product_id))
    } catch (e) {
      console.error("Failed to load wishlist", e)
    }
  }, [])

  useEffect(() => {
    if (isAuthenticated) {
      setLoading(true)
      refreshWishlist().finally(() => setLoading(false))
    } else {
      setWishlistIds([])
      setLoading(false)
    }
  }, [isAuthenticated, refreshWishlist])

  const toggleWishlist = async (productId: string) => {
    await api.toggleWishlist(productId)
    await refreshWishlist()
  }

  const isInWishlist = (productId: string) => wishlistIds.includes(productId)

  return (
    <WishlistContext.Provider
      value={{ wishlistIds, toggleWishlist, isInWishlist, loading }}
    >
      {children}
    </WishlistContext.Provider>
  )
}
