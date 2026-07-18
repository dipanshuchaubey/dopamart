use axum::{extract::State, Json};
use sqlx::Row;

use crate::models::{AddToCartRequest, CartItemWithProduct, UpdateQuantityRequest};
use crate::state::AppState;

pub async fn get_cart_items(
    State(state): State<AppState>,
) -> Result<Json<Vec<CartItemWithProduct>>, (axum::http::StatusCode, String)> {
    let rows = sqlx::query(
        r#"SELECT ci.id, ci.product_id, ci.quantity, ci.selected_color,
                  ci.selected_size, ci.coupon_applied,
                  p.name, p.brand, p.price::FLOAT8 as price, p.original_price::FLOAT8 as original_price, p.emoji, p.gradient
           FROM cart_items ci
           JOIN products p ON ci.product_id = p.id
           ORDER BY ci.id"#,
    )
    .fetch_all(&state.pool)
    .await
    .map_err(|e| (axum::http::StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?;

    let items: Vec<CartItemWithProduct> = rows
        .iter()
        .map(|row| CartItemWithProduct {
            id: row.get("id"),
            product_id: row.get("product_id"),
            quantity: row.get("quantity"),
            selected_color: row.get("selected_color"),
            selected_size: row.get("selected_size"),
            coupon_applied: row.get("coupon_applied"),
            name: row.get("name"),
            brand: row.get("brand"),
            price: row.get("price"),
            original_price: row.get("original_price"),
            emoji: row.get("emoji"),
            gradient: row.get("gradient"),
        })
        .collect();

    Ok(Json(items))
}

pub async fn add_to_cart(
    State(state): State<AppState>,
    Json(payload): Json<AddToCartRequest>,
) -> Result<Json<CartItemWithProduct>, (axum::http::StatusCode, String)> {
    let existing = sqlx::query("SELECT id, quantity FROM cart_items WHERE product_id = $1 AND selected_color = $2 AND selected_size = $3")
        .bind(&payload.product_id)
        .bind(&payload.selected_color)
        .bind(&payload.selected_size)
        .fetch_optional(&state.pool)
        .await
        .map_err(|e| (axum::http::StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?;

    if let Some(row) = existing {
        let id: uuid::Uuid = row.get("id");
        let qty: i32 = row.get("quantity");
        sqlx::query("UPDATE cart_items SET quantity = $1 WHERE id = $2")
            .bind(qty + 1)
            .bind(id)
            .execute(&state.pool)
            .await
            .map_err(|e| (axum::http::StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?;
    } else {
        sqlx::query(
            "INSERT INTO cart_items (product_id, quantity, selected_color, selected_size) VALUES ($1, 1, $2, $3)",
        )
        .bind(&payload.product_id)
        .bind(&payload.selected_color)
        .bind(&payload.selected_size)
        .execute(&state.pool)
        .await
        .map_err(|e| (axum::http::StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?;
    }

    let row = sqlx::query(
        r#"SELECT ci.id, ci.product_id, ci.quantity, ci.selected_color,
                  ci.selected_size, ci.coupon_applied,
                  p.name, p.brand, p.price::FLOAT8 as price, p.original_price::FLOAT8 as original_price, p.emoji, p.gradient
           FROM cart_items ci
           JOIN products p ON ci.product_id = p.id
           WHERE ci.product_id = $1 AND ci.selected_color = $2 AND ci.selected_size = $3"#,
    )
    .bind(&payload.product_id)
    .bind(&payload.selected_color)
    .bind(&payload.selected_size)
    .fetch_one(&state.pool)
    .await
    .map_err(|e| (axum::http::StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?;

    Ok(Json(CartItemWithProduct {
        id: row.get("id"),
        product_id: row.get("product_id"),
        quantity: row.get("quantity"),
        selected_color: row.get("selected_color"),
        selected_size: row.get("selected_size"),
        coupon_applied: row.get("coupon_applied"),
        name: row.get("name"),
        brand: row.get("brand"),
        price: row.get("price"),
        original_price: row.get("original_price"),
        emoji: row.get("emoji"),
        gradient: row.get("gradient"),
    }))
}

pub async fn update_quantity(
    State(state): State<AppState>,
    axum::extract::Path(id): axum::extract::Path<uuid::Uuid>,
    Json(payload): Json<UpdateQuantityRequest>,
) -> Result<Json<serde_json::Value>, (axum::http::StatusCode, String)> {
    if payload.quantity <= 0 {
        sqlx::query("DELETE FROM cart_items WHERE id = $1")
            .bind(id)
            .execute(&state.pool)
            .await
            .map_err(|e| (axum::http::StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?;
    } else {
        sqlx::query("UPDATE cart_items SET quantity = $1 WHERE id = $2")
            .bind(payload.quantity)
            .bind(id)
            .execute(&state.pool)
            .await
            .map_err(|e| (axum::http::StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?;
    }

    Ok(Json(serde_json::json!({ "success": true })))
}

pub async fn remove_from_cart(
    State(state): State<AppState>,
    axum::extract::Path(id): axum::extract::Path<uuid::Uuid>,
) -> Result<Json<serde_json::Value>, (axum::http::StatusCode, String)> {
    sqlx::query("DELETE FROM cart_items WHERE id = $1")
        .bind(id)
        .execute(&state.pool)
        .await
        .map_err(|e| (axum::http::StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?;

    Ok(Json(serde_json::json!({ "success": true })))
}

pub async fn apply_coupon(
    State(state): State<AppState>,
) -> Result<Json<serde_json::Value>, (axum::http::StatusCode, String)> {
    sqlx::query("UPDATE cart_items SET coupon_applied = true")
        .execute(&state.pool)
        .await
        .map_err(|e| (axum::http::StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?;

    Ok(Json(serde_json::json!({ "success": true })))
}

pub async fn clear_cart(
    State(state): State<AppState>,
) -> Result<Json<serde_json::Value>, (axum::http::StatusCode, String)> {
    sqlx::query("DELETE FROM cart_items")
        .execute(&state.pool)
        .await
        .map_err(|e| (axum::http::StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?;

    Ok(Json(serde_json::json!({ "success": true })))
}
