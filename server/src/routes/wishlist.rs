use axum::{extract::State, Json};
use sqlx::Row;

use crate::models::WishlistItem;
use crate::state::AppState;

pub async fn get_wishlist(
    State(state): State<AppState>,
) -> Result<Json<Vec<WishlistItem>>, (axum::http::StatusCode, String)> {
    let rows = sqlx::query_as::<_, WishlistItem>(
        "SELECT id, product_id FROM wishlist_items ORDER BY id",
    )
    .fetch_all(&state.pool)
    .await
    .map_err(|e| (axum::http::StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?;

    Ok(Json(rows))
}

pub async fn toggle_wishlist(
    State(state): State<AppState>,
    axum::extract::Path(product_id): axum::extract::Path<String>,
) -> Result<Json<serde_json::Value>, (axum::http::StatusCode, String)> {
    let existing = sqlx::query("SELECT id FROM wishlist_items WHERE product_id = $1")
        .bind(&product_id)
        .fetch_optional(&state.pool)
        .await
        .map_err(|e| (axum::http::StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?;

    if let Some(row) = existing {
        let id: uuid::Uuid = row.get("id");
        sqlx::query("DELETE FROM wishlist_items WHERE id = $1")
            .bind(id)
            .execute(&state.pool)
            .await
            .map_err(|e| (axum::http::StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?;
        Ok(Json(serde_json::json!({ "added": false })))
    } else {
        sqlx::query("INSERT INTO wishlist_items (product_id) VALUES ($1)")
            .bind(&product_id)
            .execute(&state.pool)
            .await
            .map_err(|e| (axum::http::StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?;
        Ok(Json(serde_json::json!({ "added": true })))
    }
}
