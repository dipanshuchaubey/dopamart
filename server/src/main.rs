use axum::{routing::get, routing::post, routing::delete, Router, middleware::Next, extract::Request, response::Response};
use tower_http::cors::{Any, CorsLayer};

mod db;
mod models;
mod routes;
mod state;
mod auth;

use db::create_pool;
use state::AppState;

#[tokio::main]
async fn main() {
    dotenvy::dotenv().ok();

    let database_url = std::env::var("DATABASE_URL")
        .expect("DATABASE_URL must be set in .env");

    let pool = create_pool(&database_url).await;

    run_migrations(&pool).await;

    let state = AppState { pool };
    let jwks_cache = auth::JwksCache::new();

    let cors = CorsLayer::new()
        .allow_origin(Any)
        .allow_methods(Any)
        .allow_headers(Any);

    // Protected routes — require a valid Google JWT
    let protected_routes = Router::new()
        .route("/api/cart", get(routes::cart::get_cart_items))
        .route("/api/cart", post(routes::cart::add_to_cart))
        .route("/api/cart/{id}", axum::routing::patch(routes::cart::update_quantity))
        .route("/api/cart/{id}", delete(routes::cart::remove_from_cart))
        .route("/api/cart/apply-coupon", post(routes::cart::apply_coupon))
        .route("/api/cart/clear", delete(routes::cart::clear_cart))
        .route("/api/wishlist", get(routes::wishlist::get_wishlist))
        .route("/api/wishlist/{product_id}", post(routes::wishlist::toggle_wishlist))
        .route("/api/orders", get(routes::orders::get_orders))
        .route("/api/orders", post(routes::orders::place_order))
        .route("/api/auth/register", post(routes::users::register_user))
        .route("/api/me", get(routes::users::get_me))
        .route_layer(axum::middleware::from_fn(auth::require_auth));

    // Public routes — no auth needed for browsing
    let app = Router::new()
        .route("/api/categories", get(routes::products::get_categories))
        .route("/api/products", get(routes::products::get_products))
        .route("/api/products/search", get(routes::products::search_products))
        .route("/api/products/{id}", get(routes::products::get_product))
        .route("/api/products/category/{category_id}", get(routes::products::get_products_by_category))
        .merge(protected_routes)
        .layer(axum::middleware::from_fn(log_request))
        .layer(cors)
        .layer(axum::Extension(jwks_cache))
        .with_state(state);

    let listener = tokio::net::TcpListener::bind("0.0.0.0:3001")
        .await
        .expect("Failed to bind to port 3001");

    println!("DopaMart server running on http://0.0.0.0:3001");

    axum::serve(listener, app)
        .await
        .expect("Server failed");
}

async fn run_migrations(pool: &sqlx::PgPool) {
    let migration_001 = include_str!("../migrations/001_create_tables.sql");
    let migration_002 = include_str!("../migrations/002_seed_data.sql");
    let migration_003 = include_str!("../migrations/003_create_users_table.sql");
    let migration_004 = include_str!("../migrations/004_add_user_id_to_tables.sql");
    let migration_005 = include_str!("../migrations/005_convert_prices_to_inr.sql");
    let migration_006 = include_str!("../migrations/006_expand_products_with_images.sql");

    for sql in [migration_001, migration_002, migration_003, migration_004, migration_005, migration_006] {
        for statement in sql.split(';') {
            let stmt = statement.trim();
            if !stmt.is_empty() {
                if let Err(e) = sqlx::query(stmt).execute(pool).await {
                    eprintln!("Migration error (non-fatal): {}", e);
                }
            }
        }
    }
}

async fn log_request(req: Request, next: Next) -> Response {
    let method = req.method().clone();
    let uri = req.uri().clone();
    let auth_header = req.headers()
        .get("authorization")
        .map(|v| v.to_str().unwrap_or("<invalid>").to_string())
        .unwrap_or_else(|| "<none>".to_string());

    println!("\n→ {} {}\n  Authorization: {}", method, uri, auth_header);

    let response = next.run(req).await;

    println!("← {} {} → {}", method, uri, response.status());
    response
}
