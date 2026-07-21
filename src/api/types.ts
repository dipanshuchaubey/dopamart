export interface UserProfile {
  id: string
  email: string
  name: string | null
  picture_url: string | null
  created_at: string
  last_login_at: string
}

export interface Category {
  id: string
  name: string
  emoji: string
}

export interface Product {
  id: string
  name: string
  brand: string
  price: number
  original_price: number
  discount: number
  rating: number
  review_count: number
  emoji: string
  gradient: string
  category_id: string
  description: string
  colors: string[]
  sizes: string[]
  badge?: "NEW" | "HOT" | "LIMITED" | "SALE" | null
  image_url?: string | null
}

export interface CartItem {
  id: string
  product_id: string
  quantity: number
  selected_color: string
  selected_size: string
  coupon_applied: boolean
  name: string
  brand: string
  price: number
  original_price: number
  emoji: string
  gradient: string
  image_url?: string | null
}

export interface WishlistItem {
  id: string
  product_id: string
}

export interface OrderItemDetail {
  product_id: string
  name: string
  brand: string
  emoji: string
  quantity: number
  selected_color: string
  selected_size: string
  price_at_purchase: number
  image_url?: string | null
}

export interface Order {
  id: string
  order_code: string
  total: number
  status: "Processing" | "Delivered" | "Cancelled"
  created_at: string
  items: OrderItemDetail[]
}

