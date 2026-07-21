use axum::{extract::State, Json};
use sqlx::Row;

use crate::auth::{Claims, get_user_id};
use crate::models::UserProfile;
use crate::state::AppState;

/// Register or re-authenticate a user.
///
/// Security: All user data is extracted from server-verified JWT claims,
/// NOT from client-supplied request body. The client sends nothing —
/// the `Claims` are injected by the `require_auth` middleware after
/// validating the Google JWT via JWKS.
///
/// For new users: inserts full profile from JWT claims.
/// For returning users: only updates `last_login_at`. No other fields are touched.
pub async fn register_user(
    State(state): State<AppState>,
    req: axum::extract::Request,
) -> Result<Json<UserProfile>, (axum::http::StatusCode, String)> {
    let claims = req.extensions().get::<Claims>().cloned().ok_or_else(|| {
        (
            axum::http::StatusCode::UNAUTHORIZED,
            "Missing authentication claims".to_string(),
        )
    })?;

    // Atomic upsert: insert new user OR just bump last_login_at for existing user.
    // ON CONFLICT ensures we never create duplicates. EXCLUDED refers to the
    // values that *would have been* inserted, but we intentionally only update
    // last_login_at — name, email, picture are left as they were on first registration.
    let row = sqlx::query(
        r#"INSERT INTO users (google_id, email, name, picture_url)
           VALUES ($1, $2, $3, $4)
           ON CONFLICT (google_id) DO UPDATE SET last_login_at = now()
           RETURNING id, email, name, picture_url, created_at, last_login_at"#,
    )
    .bind(&claims.sub)
    .bind(&claims.email)
    .bind(&claims.name)
    .bind(&claims.picture)
    .fetch_one(&state.pool)
    .await
    .map_err(|e| {
        eprintln!("User registration error: {}", e);
        (
            axum::http::StatusCode::INTERNAL_SERVER_ERROR,
            "Failed to register user".to_string(),
        )
    })?;

    let profile = UserProfile {
        id: row.get("id"),
        email: row.get("email"),
        name: row.get("name"),
        picture_url: row.get("picture_url"),
        created_at: row.get("created_at"),
        last_login_at: row.get("last_login_at"),
    };

    Ok(Json(profile))
}

/// Get the currently authenticated user's profile.
pub async fn get_me(
    State(state): State<AppState>,
    req: axum::extract::Request,
) -> Result<Json<UserProfile>, (axum::http::StatusCode, String)> {
    let claims = req.extensions().get::<Claims>().cloned()
        .ok_or((axum::http::StatusCode::UNAUTHORIZED, "Missing claims".to_string()))?;
    let user_id = get_user_id(&state.pool, &claims.sub).await?;

    let row = sqlx::query(
        "SELECT id, email, name, picture_url, created_at, last_login_at FROM users WHERE id = $1",
    )
    .bind(user_id)
    .fetch_one(&state.pool)
    .await
    .map_err(|e| (axum::http::StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?;

    Ok(Json(UserProfile {
        id: row.get("id"),
        email: row.get("email"),
        name: row.get("name"),
        picture_url: row.get("picture_url"),
        created_at: row.get("created_at"),
        last_login_at: row.get("last_login_at"),
    }))
}
