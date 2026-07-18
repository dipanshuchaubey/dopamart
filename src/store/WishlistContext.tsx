import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode
} from "react"

interface WishlistContextValue {
  wishlistIds: string[]
  toggleWishlist: (productId: string) => void
  isInWishlist: (productId: string) => boolean
}

const WishlistContext = createContext<WishlistContextValue | null>(null)

export function useWishlist() {
  const ctx = useContext(WishlistContext)
  if (!ctx) throw new Error("useWishlist must be used within WishlistProvider")
  return ctx
}

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("dopamart-wishlist")
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed)) return parsed
      }
    } catch (e) {
      console.error("Failed to parse wishlist", e)
    }
    return []
  })

  useEffect(() => {
    try {
      localStorage.setItem("dopamart-wishlist", JSON.stringify(wishlistIds))
    } catch (e) {
      console.error("Failed to save wishlist", e)
    }
  }, [wishlistIds])

  const toggleWishlist = (productId: string) => {
    setWishlistIds(prev =>
      prev.includes(productId)
        ? prev.filter(id => id !== productId)
        : [...prev, productId]
    )
  }

  const isInWishlist = (productId: string) => wishlistIds.includes(productId)

  return (
    <WishlistContext.Provider
      value={{ wishlistIds, toggleWishlist, isInWishlist }}
    >
      {children}
    </WishlistContext.Provider>
  )
}
