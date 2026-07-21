use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use sqlx::FromRow;

#[derive(Debug, Serialize, Deserialize, FromRow)]
pub struct Category {
    pub id: String,
    pub name: String,
    pub emoji: String,
}

#[derive(Debug, Serialize, Deserialize, FromRow)]
pub struct Product {
    pub id: String,
    pub name: String,
    pub brand: String,
    pub price: f64,
    pub original_price: f64,
    pub discount: f64,
    pub rating: f64,
    pub review_count: i32,
    pub emoji: String,
    pub gradient: String,
    pub category_id: String,
    pub description: String,
    pub colors: serde_json::Value,
    pub sizes: serde_json::Value,
    pub badge: Option<String>,
    pub image_url: Option<String>,
}

#[derive(Debug, Serialize, Deserialize, FromRow)]
pub struct CartItem {
    pub id: uuid::Uuid,
    pub product_id: String,
    pub quantity: i32,
    pub selected_color: String,
    pub selected_size: String,
    pub coupon_applied: bool,
}

#[derive(Debug, Serialize, Deserialize, FromRow)]
pub struct CartItemWithProduct {
    pub id: uuid::Uuid,
    pub product_id: String,
    pub quantity: i32,
    pub selected_color: String,
    pub selected_size: String,
    pub coupon_applied: bool,
    pub name: String,
    pub brand: String,
    pub price: f64,
    pub original_price: f64,
    pub emoji: String,
    pub gradient: String,
    pub image_url: Option<String>,
}

#[derive(Debug, Serialize, Deserialize, FromRow)]
pub struct WishlistItem {
    pub id: uuid::Uuid,
    pub product_id: String,
}

#[derive(Debug, Serialize, Deserialize, FromRow)]
pub struct Order {
    pub id: uuid::Uuid,
    pub order_code: String,
    pub total: f64,
    pub status: String,
    pub created_at: DateTime<Utc>,
}

#[derive(Debug, Serialize, Deserialize, FromRow)]
pub struct OrderItem {
    pub id: uuid::Uuid,
    pub order_id: uuid::Uuid,
    pub product_id: String,
    pub quantity: i32,
    pub selected_color: String,
    pub selected_size: String,
    pub price_at_purchase: f64,
}

#[derive(Debug, Serialize, Deserialize, FromRow)]
pub struct OrderWithItems {
    pub id: uuid::Uuid,
    pub order_code: String,
    pub total: f64,
    pub status: String,
    pub created_at: DateTime<Utc>,
    pub items: Vec<OrderItemDetail>,
}

#[derive(Debug, Serialize, Deserialize, FromRow)]
pub struct OrderItemDetail {
    pub product_id: String,
    pub name: String,
    pub brand: String,
    pub emoji: String,
    pub quantity: i32,
    pub selected_color: String,
    pub selected_size: String,
    pub price_at_purchase: f64,
    pub image_url: Option<String>,
}

#[derive(Debug, Deserialize)]
pub struct CreateOrderRequest {
    pub items: Vec<CreateOrderItem>,
    pub total: f64,
}

#[derive(Debug, Deserialize)]
pub struct CreateOrderItem {
    pub product_id: String,
    pub quantity: i32,
    pub selected_color: String,
    pub selected_size: String,
    pub price: f64,
}

#[derive(Debug, Deserialize)]
pub struct AddToCartRequest {
    pub product_id: String,
    pub selected_color: String,
    pub selected_size: String,
}

#[derive(Debug, Deserialize)]
pub struct UpdateQuantityRequest {
    pub quantity: i32,
}

#[derive(Debug, Serialize, Deserialize, FromRow)]
pub struct User {
    pub id: uuid::Uuid,
    pub google_id: String,
    pub email: String,
    pub name: Option<String>,
    pub picture_url: Option<String>,
    pub phone: Option<String>,
    pub created_at: DateTime<Utc>,
    pub last_login_at: DateTime<Utc>,
}

/// Safe subset of User for API responses — excludes google_id and internal fields
#[derive(Debug, Serialize)]
pub struct UserProfile {
    pub id: uuid::Uuid,
    pub email: String,
    pub name: Option<String>,
    pub picture_url: Option<String>,
    pub created_at: DateTime<Utc>,
    pub last_login_at: DateTime<Utc>,
}

impl From<User> for UserProfile {
    fn from(user: User) -> Self {
        UserProfile {
            id: user.id,
            email: user.email,
            name: user.name,
            picture_url: user.picture_url,
            created_at: user.created_at,
            last_login_at: user.last_login_at,
        }
    }
}
