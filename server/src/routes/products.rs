use axum::{extract::State, Json};

use crate::models::{Category, Product};
use crate::state::AppState;

pub async fn get_categories(
    State(state): State<AppState>,
) -> Result<Json<Vec<Category>>, (axum::http::StatusCode, String)> {
    let rows = sqlx::query_as::<_, Category>("SELECT id, name, emoji FROM categories ORDER BY id")
        .fetch_all(&state.pool)
        .await
        .map_err(|e| (axum::http::StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?;

    Ok(Json(rows))
}

pub async fn get_products(
    State(state): State<AppState>,
) -> Result<Json<Vec<Product>>, (axum::http::StatusCode, String)> {
    let rows = sqlx::query_as::<_, Product>(
        r#"SELECT id, name, brand, price::FLOAT8 as price, original_price::FLOAT8 as original_price, discount::FLOAT8 as discount, rating::FLOAT8 as rating,
                  review_count, emoji, gradient, category_id, description,
                  colors, sizes, badge, image_url
           FROM products ORDER BY review_count DESC"#,
    )
    .fetch_all(&state.pool)
    .await
    .map_err(|e| (axum::http::StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?;

    Ok(Json(rows))
}

pub async fn get_products_by_category(
    State(state): State<AppState>,
    axum::extract::Path(category_id): axum::extract::Path<String>,
) -> Result<Json<Vec<Product>>, (axum::http::StatusCode, String)> {
    let rows = if category_id == "all" {
        sqlx::query_as::<_, Product>(
            r#"SELECT id, name, brand, price::FLOAT8 as price, original_price::FLOAT8 as original_price, discount::FLOAT8 as discount, rating::FLOAT8 as rating,
                      review_count, emoji, gradient, category_id, description,
                      colors, sizes, badge, image_url
               FROM products ORDER BY review_count DESC"#,
        )
        .fetch_all(&state.pool)
        .await
    } else {
        sqlx::query_as::<_, Product>(
            r#"SELECT id, name, brand, price::FLOAT8 as price, original_price::FLOAT8 as original_price, discount::FLOAT8 as discount, rating::FLOAT8 as rating,
                      review_count, emoji, gradient, category_id, description,
                      colors, sizes, badge, image_url
               FROM products WHERE category_id = $1 ORDER BY review_count DESC"#,
        )
        .bind(&category_id)
        .fetch_all(&state.pool)
        .await
    };

    let rows = rows.map_err(|e| (axum::http::StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?;
    Ok(Json(rows))
}

pub async fn get_product(
    State(state): State<AppState>,
    axum::extract::Path(id): axum::extract::Path<String>,
) -> Result<Json<Product>, (axum::http::StatusCode, String)> {
    let row = sqlx::query_as::<_, Product>(
        r#"SELECT id, name, brand, price::FLOAT8 as price, original_price::FLOAT8 as original_price, discount::FLOAT8 as discount, rating::FLOAT8 as rating,
                  review_count, emoji, gradient, category_id, description,
                  colors, sizes, badge, image_url
           FROM products WHERE id = $1"#,
    )
    .bind(&id)
    .fetch_optional(&state.pool)
    .await
    .map_err(|e| (axum::http::StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?;

    match row {
        Some(product) => Ok(Json(product)),
        None => Err((axum::http::StatusCode::NOT_FOUND, "Product not found".to_string())),
    }
}

pub async fn search_products(
    State(state): State<AppState>,
    axum::extract::Query(params): axum::extract::Query<std::collections::HashMap<String, String>>,
) -> Result<Json<Vec<Product>>, (axum::http::StatusCode, String)> {
    let query = params.get("q").cloned().unwrap_or_default();
    let pattern = format!("%{}%", query.to_lowercase());

    let rows = sqlx::query_as::<_, Product>(
        r#"SELECT id, name, brand, price::FLOAT8 as price, original_price::FLOAT8 as original_price, discount::FLOAT8 as discount, rating::FLOAT8 as rating,
                  review_count, emoji, gradient, category_id, description,
                  colors, sizes, badge, image_url
           FROM products
           WHERE LOWER(name) LIKE $1
              OR LOWER(brand) LIKE $1
              OR LOWER(category_id) LIKE $1
           ORDER BY review_count DESC"#,
    )
    .bind(&pattern)
    .fetch_all(&state.pool)
    .await
    .map_err(|e| (axum::http::StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?;

    Ok(Json(rows))
}
