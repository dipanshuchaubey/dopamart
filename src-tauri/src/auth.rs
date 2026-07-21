use tauri::{command, AppHandle, Manager, Runtime};

#[derive(serde::Serialize)]
struct SignInArgs {
    silent: bool,
}

#[command]
pub async fn sign_in_with_google<R: Runtime>(app: AppHandle<R>, silent: bool) -> Result<String, String> {
    #[cfg(target_os = "android")]
    {
        use serde::Deserialize;

        #[derive(Deserialize)]
        struct TokenResponse {
            token: String,
        }

        let plugin = app.state::<crate::google_auth::GoogleAuth<R>>();
        let response: TokenResponse = plugin
            .0
            .run_mobile_plugin("signInWithGoogle", SignInArgs { silent })
            .map_err(|e| format!("Google Auth error: {}", e))?;
        return Ok(response.token);
    }

    #[cfg(not(target_os = "android"))]
    {
        // Desktop/dev fallback — returns a mock token
        Ok("mock_jwt_token_from_google".to_string())
    }
}
