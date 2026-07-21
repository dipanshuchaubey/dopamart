use jsonwebtoken::{decode, decode_header, Algorithm, DecodingKey, Validation};
use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct Claims {
    pub sub: String,
    pub email: String,
    pub name: Option<String>,
    pub exp: usize,
    pub aud: String,
    pub iss: String,
}

#[tokio::main]
async fn main() {
    let token = "eyJhbGciOiJSUzI1NiIsImtpZCI6IjU4OTYyMjUzMjk3OTQzNDZiMDYzOWU2ZjlkN2JkOGJjZTI5NTRmZDIiLCJ0eXAiOiJKV1QifQ.eyJpc3MiOiJodHRwczovL2FjY291bnRzLmdvb2dsZS5jb20iLCJhenAiOiIyOTQyOTQxOTczOTEtZXZldHVrb3E4YmJza29lZmVrcmdrN2d0ZWRvdThtYzUuYXBwcy5nb29nbGV1c2VyY29udGVudC5jb20iLCJhdWQiOiIyOTQyOTQxOTczOTEtYW5wNmJjcWt2am4yaHBkaThpaGdkcXE3amliMXY1MGEuYXBwcy5nb29nbGV1c2VyY29udGVudC5jb20iLCJzdWIiOiIxMDk3NjExODkyNTI2MTc4NjA1MDEiLCJlbWFpbCI6ImRpcGFuc2h1ZGRjQGdtYWlsLmNvbSIsImVtYWlsX3ZlcmlmaWVkIjp0cnVlLCJuYW1lIjoiRGlwYW5zaHUiLCJwaWN0dXJlIjoiaHR0cHM6Ly9saDMuZ29vZ2xldXNlcmNvbnRlbnQuY29tL2EvQUNnOG9jTDlfMTRfWWNnRHVuengwdlI5ZWZWVkQxVVNsY19nR2ozX0s4RENreW5hY091dnR4cGU9czk2LWMiLCJnaXZlbl9uYW1lIjoiRGlwYW5zaHUiLCJpYXQiOjE3ODQ2Mzk4OTYsImV4cCI6MTc4NDY0MzQ5Nn0.jAE0R6beZGyjmBFmiMPHqBYMSMKK-sUacgdLHaHQeAeERDZkDGteROdOYicm9J_cNF2RFh8CKA0QMmYbohjFkdJ1ZszSYNe7VeNuLdVAsRafKzn3ii9aqKODn9UHmB2Xy1_GwgITfBTxPsKNeeFROncUj0aGEp83OEbYbLffYmFm96ZB44qK_av1slLtewLTULJBky6Irn2iATfyfViFxFgyz5MbmgP7XZ1-vsd6M8pgwwFoOcyEHmnm8guTZ9Tvf_5jKHq-bZKtcrfnk9wF3r2kwnLXGVo5ffLx90zmvz6CsTqzxIkEEWk5bTzQWLglQ1ZmNI3OhM2VWATld5VBrg";
    
    let client_id = "294294197391-anp6bcqkvjn2hpdi8ihgdqq7jib1v50a.apps.googleusercontent.com";
    let mut validation = Validation::new(Algorithm::RS256);
    validation.set_audience(&[client_id]);
    validation.set_issuer(&["https://accounts.google.com", "accounts.google.com"]);
    validation.insecure_disable_signature_validation(); // to bypass signature check for debugging

    // The signature check might fail because insecure_disable_signature_validation only ignores signature, but requires a key.
    // Let's decode without verification manually just to see the claims, or try with empty key.
    match decode::<Claims>(token, &DecodingKey::from_secret(b""), &validation) {
        Ok(t) => println!("Success: {:?}", t.claims),
        Err(e) => println!("Error: {:?}", e),
    }
}
