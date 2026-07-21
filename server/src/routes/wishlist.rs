use axum::{extract::State, Json};
use sqlx::Row;

use crate::auth::{Claims, get_user_id};
use crate::models::WishlistItem;
use crate::state::AppState;

pub async fn get_wishlist(
    State(state): State<AppState>,
    req: axum::extract::Request,
) -> Result<Json<Vec<WishlistItem>>, (axum::http::StatusCode, String)> {
    let claims = req.extensions().get::<Claims>().cloned()
        .ok_or((axum::http::StatusCode::UNAUTHORIZED, "Missing claims".to_string()))?;
    let user_id = get_user_id(&state.pool, &claims.sub).await?;

    let rows = sqlx::query_as::<_, WishlistItem>(
        "SELECT id, product_id FROM wishlist_items WHERE user_id = $1 ORDER BY id",
    )
    .bind(user_id)
    .fetch_all(&state.pool)
    .await
    .map_err(|e| (axum::http::StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?;

    Ok(Json(rows))
}

pub async fn toggle_wishlist(
    State(state): State<AppState>,
    axum::extract::Path(product_id): axum::extract::Path<String>,
    req: axum::extract::Request,
) -> Result<Json<serde_json::Value>, (axum::http::StatusCode, String)> {
    let claims = req.extensions().get::<Claims>().cloned()
        .ok_or((axum::http::StatusCode::UNAUTHORIZED, "Missing claims".to_string()))?;
    let user_id = get_user_id(&state.pool, &claims.sub).await?;

    let existing = sqlx::query("SELECT id FROM wishlist_items WHERE product_id = $1 AND user_id = $2")
        .bind(&product_id)
        .bind(user_id)
        .fetch_optional(&state.pool)
        .await
        .map_err(|e| (axum::http::StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?;

    if let Some(row) = existing {
        let id: uuid::Uuid = row.get("id");
        sqlx::query("DELETE FROM wishlist_items WHERE id = $1 AND user_id = $2")
            .bind(id)
            .bind(user_id)
            .execute(&state.pool)
            .await
            .map_err(|e| (axum::http::StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?;
        Ok(Json(serde_json::json!({ "added": false })))
    } else {
        sqlx::query("INSERT INTO wishlist_items (user_id, product_id) VALUES ($1, $2)")
            .bind(user_id)
            .bind(&product_id)
            .execute(&state.pool)
            .await
            .map_err(|e| (axum::http::StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?;
        Ok(Json(serde_json::json!({ "added": true })))
    }
}
