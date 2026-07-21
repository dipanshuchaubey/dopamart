use axum::{extract::State, Json};
use sqlx::Row;

use crate::auth::{Claims, get_user_id};
use crate::models::{AddToCartRequest, CartItemWithProduct, UpdateQuantityRequest};
use crate::state::AppState;

pub async fn get_cart_items(
    State(state): State<AppState>,
    req: axum::extract::Request,
) -> Result<Json<Vec<CartItemWithProduct>>, (axum::http::StatusCode, String)> {
    let claims = req.extensions().get::<Claims>().cloned()
        .ok_or((axum::http::StatusCode::UNAUTHORIZED, "Missing claims".to_string()))?;
    let user_id = get_user_id(&state.pool, &claims.sub).await?;

    let rows = sqlx::query(
        r#"SELECT ci.id, ci.product_id, ci.quantity, ci.selected_color,
                  ci.selected_size, ci.coupon_applied,
                  p.name, p.brand, p.price::FLOAT8 as price, p.original_price::FLOAT8 as original_price, p.emoji, p.gradient, p.image_url
           FROM cart_items ci
           JOIN products p ON ci.product_id = p.id
           WHERE ci.user_id = $1
           ORDER BY ci.id"#,
    )
    .bind(user_id)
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
            image_url: row.get("image_url"),
        })
        .collect();

    Ok(Json(items))
}

pub async fn add_to_cart(
    State(state): State<AppState>,
    req: axum::extract::Request,
) -> Result<Json<CartItemWithProduct>, (axum::http::StatusCode, String)> {
    let claims = req.extensions().get::<Claims>().cloned()
        .ok_or((axum::http::StatusCode::UNAUTHORIZED, "Missing claims".to_string()))?;

    // Parse the body manually since we already consumed req for claims
    let body = axum::body::to_bytes(req.into_body(), 1024 * 16)
        .await
        .map_err(|e| (axum::http::StatusCode::BAD_REQUEST, e.to_string()))?;
    let payload: AddToCartRequest = serde_json::from_slice(&body)
        .map_err(|e| (axum::http::StatusCode::BAD_REQUEST, e.to_string()))?;

    let user_id = get_user_id(&state.pool, &claims.sub).await?;

    let existing = sqlx::query("SELECT id, quantity FROM cart_items WHERE user_id = $1 AND product_id = $2 AND selected_color = $3 AND selected_size = $4")
        .bind(user_id)
        .bind(&payload.product_id)
        .bind(&payload.selected_color)
        .bind(&payload.selected_size)
        .fetch_optional(&state.pool)
        .await
        .map_err(|e| (axum::http::StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?;

    if let Some(row) = existing {
        let id: uuid::Uuid = row.get("id");
        let qty: i32 = row.get("quantity");
        sqlx::query("UPDATE cart_items SET quantity = $1 WHERE id = $2 AND user_id = $3")
            .bind(qty + 1)
            .bind(id)
            .bind(user_id)
            .execute(&state.pool)
            .await
            .map_err(|e| (axum::http::StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?;
    } else {
        sqlx::query(
            "INSERT INTO cart_items (user_id, product_id, quantity, selected_color, selected_size) VALUES ($1, $2, 1, $3, $4)",
        )
        .bind(user_id)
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
                  p.name, p.brand, p.price::FLOAT8 as price, p.original_price::FLOAT8 as original_price, p.emoji, p.gradient, p.image_url
           FROM cart_items ci
           JOIN products p ON ci.product_id = p.id
           WHERE ci.user_id = $1 AND ci.product_id = $2 AND ci.selected_color = $3 AND ci.selected_size = $4"#,
    )
    .bind(user_id)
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
        image_url: row.get("image_url"),
    }))
}

pub async fn update_quantity(
    State(state): State<AppState>,
    axum::extract::Path(id): axum::extract::Path<uuid::Uuid>,
    req: axum::extract::Request,
) -> Result<Json<serde_json::Value>, (axum::http::StatusCode, String)> {
    let claims = req.extensions().get::<Claims>().cloned()
        .ok_or((axum::http::StatusCode::UNAUTHORIZED, "Missing claims".to_string()))?;

    let body = axum::body::to_bytes(req.into_body(), 1024 * 16)
        .await
        .map_err(|e| (axum::http::StatusCode::BAD_REQUEST, e.to_string()))?;
    let payload: UpdateQuantityRequest = serde_json::from_slice(&body)
        .map_err(|e| (axum::http::StatusCode::BAD_REQUEST, e.to_string()))?;

    let user_id = get_user_id(&state.pool, &claims.sub).await?;

    if payload.quantity <= 0 {
        sqlx::query("DELETE FROM cart_items WHERE id = $1 AND user_id = $2")
            .bind(id)
            .bind(user_id)
            .execute(&state.pool)
            .await
            .map_err(|e| (axum::http::StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?;
    } else {
        sqlx::query("UPDATE cart_items SET quantity = $1 WHERE id = $2 AND user_id = $3")
            .bind(payload.quantity)
            .bind(id)
            .bind(user_id)
            .execute(&state.pool)
            .await
            .map_err(|e| (axum::http::StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?;
    }

    Ok(Json(serde_json::json!({ "success": true })))
}

pub async fn remove_from_cart(
    State(state): State<AppState>,
    axum::extract::Path(id): axum::extract::Path<uuid::Uuid>,
    req: axum::extract::Request,
) -> Result<Json<serde_json::Value>, (axum::http::StatusCode, String)> {
    let claims = req.extensions().get::<Claims>().cloned()
        .ok_or((axum::http::StatusCode::UNAUTHORIZED, "Missing claims".to_string()))?;
    let user_id = get_user_id(&state.pool, &claims.sub).await?;

    sqlx::query("DELETE FROM cart_items WHERE id = $1 AND user_id = $2")
        .bind(id)
        .bind(user_id)
        .execute(&state.pool)
        .await
        .map_err(|e| (axum::http::StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?;

    Ok(Json(serde_json::json!({ "success": true })))
}

pub async fn apply_coupon(
    State(state): State<AppState>,
    req: axum::extract::Request,
) -> Result<Json<serde_json::Value>, (axum::http::StatusCode, String)> {
    let claims = req.extensions().get::<Claims>().cloned()
        .ok_or((axum::http::StatusCode::UNAUTHORIZED, "Missing claims".to_string()))?;
    let user_id = get_user_id(&state.pool, &claims.sub).await?;

    sqlx::query("UPDATE cart_items SET coupon_applied = true WHERE user_id = $1")
        .bind(user_id)
        .execute(&state.pool)
        .await
        .map_err(|e| (axum::http::StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?;

    Ok(Json(serde_json::json!({ "success": true })))
}

pub async fn clear_cart(
    State(state): State<AppState>,
    req: axum::extract::Request,
) -> Result<Json<serde_json::Value>, (axum::http::StatusCode, String)> {
    let claims = req.extensions().get::<Claims>().cloned()
        .ok_or((axum::http::StatusCode::UNAUTHORIZED, "Missing claims".to_string()))?;
    let user_id = get_user_id(&state.pool, &claims.sub).await?;

    sqlx::query("DELETE FROM cart_items WHERE user_id = $1")
        .bind(user_id)
        .execute(&state.pool)
        .await
        .map_err(|e| (axum::http::StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?;

    Ok(Json(serde_json::json!({ "success": true })))
}
