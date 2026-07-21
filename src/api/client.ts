import type {
  Product,
  Category,
  CartItem,
  WishlistItem,
  Order,
  UserProfile,
} from "./types"

const isAndroid = navigator.userAgent.toLowerCase().includes("android");
const defaultApiBase = isAndroid ? "http://10.248.209.252:3001" : "http://localhost:3001";
const API_BASE = import.meta.env.VITE_API_BASE_URL || defaultApiBase;

let authToken: string | null = localStorage.getItem('auth_token');

export function setAuthToken(token: string | null) {
  authToken = token;
  if (token) {
    localStorage.setItem('auth_token', token);
  } else {
    localStorage.removeItem('auth_token');
  }
}

export function getAuthToken(): string | null {
  return authToken;
}

async function request<T>(path: string, options?: RequestInit, isRetry = false): Promise<T> {
  // Always fetch the latest token from storage for each request
  const currentToken = localStorage.getItem('auth_token');
  
  const headers: Record<string, string> = { 
    "Content-Type": "application/json",
    ...(options?.headers as Record<string, string> || {})
  };
  
  if (currentToken) {
    headers["Authorization"] = `Bearer ${currentToken}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers, // Ensure headers are added AFTER ...options so they aren't overwritten
  });

  // Auto token refresh on 401
  if (res.status === 401 && !isRetry) {
    try {
      // @ts-ignore - invoke comes from tauri api
      const { invoke } = await import('@tauri-apps/api/core');
      const response: any = await invoke('sign_in_with_google', { silent: true });
      let token = null;
      if (typeof response === 'string') {
        token = response;
      } else if (response && typeof response.token === 'string') {
        token = response.token;
      }

      if (token) {
        setAuthToken(token);
        // Retry the request once with the new token
        return request(path, options, true);
      }
    } catch (e) {
      console.error('Silent token refresh failed:', e);
      setAuthToken(null);
      // Let it fall through to throw the error
    }
  }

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

/**
 * Register or re-authenticate the current user on the server.
 * Sends no user data in the body — the server extracts everything
 * from the already-verified JWT token in the Authorization header.
 * For new users, creates a record. For returning users, only updates last_login_at.
 */
export async function registerUser(): Promise<UserProfile> {
  return request("/api/auth/register", {
    method: "POST",
  })
}

export async function getMe(): Promise<UserProfile> {
  return request("/api/me")
}

