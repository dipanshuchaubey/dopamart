use axum::{extract::State, Json};
use sqlx::Row;

use crate::auth::{Claims, get_user_id};
use crate::models::{CreateOrderRequest, OrderItemDetail, OrderWithItems};
use crate::state::AppState;

pub async fn get_orders(
    State(state): State<AppState>,
    req: axum::extract::Request,
) -> Result<Json<Vec<OrderWithItems>>, (axum::http::StatusCode, String)> {
    let claims = req.extensions().get::<Claims>().cloned()
        .ok_or((axum::http::StatusCode::UNAUTHORIZED, "Missing claims".to_string()))?;
    let user_id = get_user_id(&state.pool, &claims.sub).await?;

    let order_rows = sqlx::query(
        "SELECT id, order_code, total::FLOAT8 as total, status, created_at FROM orders WHERE user_id = $1 ORDER BY created_at DESC",
    )
    .bind(user_id)
    .fetch_all(&state.pool)
    .await
    .map_err(|e| (axum::http::StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?;

    let mut orders = Vec::new();

    for row in order_rows {
        let order_id: uuid::Uuid = row.get("id");
        let order_code: String = row.get("order_code");
        let total: f64 = row.get("total");
        let status: String = row.get("status");
        let created_at: chrono::DateTime<chrono::Utc> = row.get("created_at");

        let item_rows = sqlx::query(
            r#"SELECT oi.product_id, p.name, p.brand, p.emoji, p.image_url,
                      oi.quantity, oi.selected_color, oi.selected_size, oi.price_at_purchase::FLOAT8 as price_at_purchase
               FROM order_items oi
               JOIN products p ON oi.product_id = p.id
               WHERE oi.order_id = $1"#,
        )
        .bind(order_id)
        .fetch_all(&state.pool)
        .await
        .map_err(|e| (axum::http::StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?;

        let items: Vec<OrderItemDetail> = item_rows
            .iter()
            .map(|r| OrderItemDetail {
                product_id: r.get("product_id"),
                name: r.get("name"),
                brand: r.get("brand"),
                emoji: r.get("emoji"),
                image_url: r.get("image_url"),
                quantity: r.get("quantity"),
                selected_color: r.get("selected_color"),
                selected_size: r.get("selected_size"),
                price_at_purchase: r.get("price_at_purchase"),
            })
            .collect();

        orders.push(OrderWithItems {
            id: order_id,
            order_code,
            total,
            status,
            created_at,
            items,
        });
    }

    Ok(Json(orders))
}

pub async fn place_order(
    State(state): State<AppState>,
    req: axum::extract::Request,
) -> Result<Json<OrderWithItems>, (axum::http::StatusCode, String)> {
    let claims = req.extensions().get::<Claims>().cloned()
        .ok_or((axum::http::StatusCode::UNAUTHORIZED, "Missing claims".to_string()))?;

    let body = axum::body::to_bytes(req.into_body(), 1024 * 64)
        .await
        .map_err(|e| (axum::http::StatusCode::BAD_REQUEST, e.to_string()))?;
    let payload: CreateOrderRequest = serde_json::from_slice(&body)
        .map_err(|e| (axum::http::StatusCode::BAD_REQUEST, e.to_string()))?;

    let user_id = get_user_id(&state.pool, &claims.sub).await?;

    let order_code = format!(
        "DPM-{}",
        &uuid::Uuid::new_v4().to_string()[..5].to_uppercase()
    );

    let order_row = sqlx::query(
        "INSERT INTO orders (user_id, order_code, total, status) VALUES ($1, $2, $3, 'Processing') RETURNING id, created_at",
    )
    .bind(user_id)
    .bind(&order_code)
    .bind(payload.total)
    .fetch_one(&state.pool)
    .await
    .map_err(|e| (axum::http::StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?;

    let order_id: uuid::Uuid = order_row.get("id");
    let created_at: chrono::DateTime<chrono::Utc> = order_row.get("created_at");

    for item in &payload.items {
        sqlx::query(
            "INSERT INTO order_items (order_id, product_id, quantity, selected_color, selected_size, price_at_purchase) VALUES ($1, $2, $3, $4, $5, $6)",
        )
        .bind(order_id)
        .bind(&item.product_id)
        .bind(item.quantity)
        .bind(&item.selected_color)
        .bind(&item.selected_size)
        .bind(item.price)
        .execute(&state.pool)
        .await
        .map_err(|e| (axum::http::StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?;
    }

    // Clear only THIS user's cart after placing the order
    sqlx::query("DELETE FROM cart_items WHERE user_id = $1")
        .bind(user_id)
        .execute(&state.pool)
        .await
        .map_err(|e| (axum::http::StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?;

    let item_rows = sqlx::query(
        r#"SELECT oi.product_id, p.name, p.brand, p.emoji, p.image_url,
                  oi.quantity, oi.selected_color, oi.selected_size, oi.price_at_purchase::FLOAT8 as price_at_purchase
           FROM order_items oi
           JOIN products p ON oi.product_id = p.id
           WHERE oi.order_id = $1"#,
    )
    .bind(order_id)
    .fetch_all(&state.pool)
    .await
    .map_err(|e| (axum::http::StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?;

    let items: Vec<OrderItemDetail> = item_rows
        .iter()
        .map(|r| OrderItemDetail {
            product_id: r.get("product_id"),
            name: r.get("name"),
            brand: r.get("brand"),
            emoji: r.get("emoji"),
            image_url: r.get("image_url"),
            quantity: r.get("quantity"),
            selected_color: r.get("selected_color"),
            selected_size: r.get("selected_size"),
            price_at_purchase: r.get("price_at_purchase"),
        })
        .collect();

    Ok(Json(OrderWithItems {
        id: order_id,
        order_code,
        total: payload.total,
        status: "Processing".to_string(),
        created_at,
        items,
    }))
}
