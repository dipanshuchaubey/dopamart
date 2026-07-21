use axum::{
    extract::Request,
    middleware::Next,
    response::Response,
    http::StatusCode,
};
use axum_extra::{
    headers::{authorization::Bearer, Authorization},
    TypedHeader,
};
use jsonwebtoken::{decode, decode_header, Algorithm, DecodingKey, Validation};
use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::sync::Arc;
use tokio::sync::RwLock;

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct Claims {
    pub sub: String,
    pub email: String,
    pub name: Option<String>,
    pub exp: usize,
    pub aud: String,
    pub iss: String,
}

#[derive(Debug, Deserialize)]
struct Jwk {
    kid: String,
    n: String,
    e: String,
}

#[derive(Debug, Deserialize)]
struct Jwks {
    keys: Vec<Jwk>,
}

#[derive(Clone)]
pub struct JwksCache {
    keys: Arc<RwLock<HashMap<String, DecodingKey>>>,
}

impl JwksCache {
    pub fn new() -> Self {
        Self {
            keys: Arc::new(RwLock::new(HashMap::new())),
        }
    }

    pub async fn get_key(&self, kid: &str) -> Option<DecodingKey> {
        let keys = self.keys.read().await;
        if let Some(key) = keys.get(kid) {
            return Some(key.clone());
        }
        drop(keys);

        // Fetch new keys
        if let Ok(response) = reqwest::get("https://www.googleapis.com/oauth2/v3/certs").await {
            if let Ok(jwks) = response.json::<Jwks>().await {
                let mut keys = self.keys.write().await;
                for jwk in jwks.keys {
                    if let Ok(key) = DecodingKey::from_rsa_components(&jwk.n, &jwk.e) {
                        keys.insert(jwk.kid.clone(), key);
                    }
                }
                return keys.get(kid).cloned();
            }
        }
        None
    }
}

pub async fn require_auth(
    TypedHeader(auth): TypedHeader<Authorization<Bearer>>,
    mut req: Request,
    next: Next,
) -> Result<Response, StatusCode> {
    let token = auth.token();
    
    let header = decode_header(token).map_err(|_| StatusCode::UNAUTHORIZED)?;
    let kid = header.kid.ok_or(StatusCode::UNAUTHORIZED)?;

    let jwks_cache = req.extensions().get::<JwksCache>().cloned().unwrap_or_else(|| JwksCache::new());
    let decoding_key = jwks_cache.get_key(&kid).await.ok_or(StatusCode::UNAUTHORIZED)?;

    let client_id = std::env::var("GOOGLE_CLIENT_ID").unwrap_or_default();
    if client_id.is_empty() {
        println!("WARNING: GOOGLE_CLIENT_ID is not set in environment! JWT audience validation will likely fail.");
    }
    
    let mut validation = Validation::new(Algorithm::RS256);
    validation.leeway = 60; // 60 seconds leeway for clock skew
    if !client_id.is_empty() {
        validation.set_audience(&[&client_id]);
    }
    validation.set_issuer(&["https://accounts.google.com", "accounts.google.com"]);

    let token_data = decode::<Claims>(token, &decoding_key, &validation)
        .map_err(|e| {
            println!("JWT error: {:?}", e);
            StatusCode::UNAUTHORIZED
        })?;

    req.extensions_mut().insert(token_data.claims);

    Ok(next.run(req).await)
}
