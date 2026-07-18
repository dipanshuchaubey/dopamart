import type {
  Product,
  Category,
  CartItem,
  WishlistItem,
  Order,
} from "./types"

const isAndroid = navigator.userAgent.toLowerCase().includes("android");
const defaultApiBase = isAndroid ? "http://10.0.2.2:3001" : "http://localhost:3001";
const API_BASE = import.meta.env.VITE_API_BASE_URL || defaultApiBase;

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  })
  if (!res.ok) {
    throw new Error(`API error: ${res.status} ${res.statusText}`)
  }
  return res.json()
}

export async function getCategories(): Promise<Category[]> {
  return request("/api/categories")
}

export async function getProducts(category?: string): Promise<Product[]> {
  if (category && category !== "all") {
    return request(`/api/products/category/${category}`)
  }
  return request("/api/products")
}

export async function getProduct(id: string): Promise<Product> {
  return request(`/api/products/${id}`)
}

export async function searchProducts(query: string): Promise<Product[]> {
  return request(`/api/products/search?q=${encodeURIComponent(query)}`)
}

export async function getCartItems(): Promise<CartItem[]> {
  return request("/api/cart")
}

export async function addToCart(
  productId: string,
  selectedColor: string,
  selectedSize: string
): Promise<CartItem> {
  return request("/api/cart", {
    method: "POST",
    body: JSON.stringify({ product_id: productId, selected_color: selectedColor, selected_size: selectedSize }),
  })
}

export async function updateCartItemQuantity(
  itemId: string,
  quantity: number
): Promise<void> {
  await request(`/api/cart/${itemId}`, {
    method: "PATCH",
    body: JSON.stringify({ quantity }),
  })
}

export async function removeFromCart(itemId: string): Promise<void> {
  await request(`/api/cart/${itemId}`, { method: "DELETE" })
}

export async function applyCoupon(): Promise<void> {
  await request("/api/cart/apply-coupon", { method: "POST" })
}

export async function clearCart(): Promise<void> {
  await request("/api/cart/clear", { method: "DELETE" })
}

export async function getWishlist(): Promise<WishlistItem[]> {
  return request("/api/wishlist")
}

export async function toggleWishlist(
  productId: string
): Promise<{ added: boolean }> {
  return request(`/api/wishlist/${productId}`, { method: "POST" })
}

export async function getOrders(): Promise<Order[]> {
  return request("/api/orders")
}

export async function placeOrder(
  items: {
    product_id: string
    quantity: number
    selected_color: string
    selected_size: string
    price: number
  }[],
  total: number
): Promise<Order> {
  return request("/api/orders", {
    method: "POST",
    body: JSON.stringify({ items, total }),
  })
}
