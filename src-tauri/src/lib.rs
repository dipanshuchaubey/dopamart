mod auth;
mod google_auth;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_notification::init())
        .plugin(google_auth::init())
        .invoke_handler(tauri::generate_handler![auth::sign_in_with_google])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
