package com.dipanshu.dopamart

import android.app.Activity
import android.util.Log
import app.tauri.annotation.Command
import app.tauri.annotation.TauriPlugin
import app.tauri.plugin.Plugin
import app.tauri.plugin.Invoke
import app.tauri.plugin.JSObject
import androidx.credentials.CredentialManager
import androidx.credentials.GetCredentialRequest
import androidx.credentials.GetCredentialResponse
import androidx.credentials.exceptions.GetCredentialException
import com.google.android.libraries.identity.googleid.GetGoogleIdOption
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch

@TauriPlugin
class GoogleAuthPlugin(private val activity: Activity): Plugin(activity) {

    @Command
    fun signInWithGoogle(invoke: Invoke) {
        val silent = false // temporarily disable silent flag parsing to fix compilation
        val credentialManager = CredentialManager.create(activity)

        val googleIdOption: GetGoogleIdOption = GetGoogleIdOption.Builder()
            .setFilterByAuthorizedAccounts(false)
            .setServerClientId("294294197391-anp6bcqkvjn2hpdi8ihgdqq7jib1v50a.apps.googleusercontent.com")
            .setAutoSelectEnabled(silent)
            .build()

        val request: GetCredentialRequest = GetCredentialRequest.Builder()
            .addCredentialOption(googleIdOption)
            .build()

        CoroutineScope(Dispatchers.Main).launch {
            try {
                val result = credentialManager.getCredential(
                    context = activity,
                    request = request
                )
                handleSignIn(result, invoke)
            } catch (e: GetCredentialException) {
                Log.e("GoogleAuthPlugin", "Sign in failed", e)
                invoke.reject("GetCredentialException: ${e.type}: ${e.message}")
            } catch (e: Exception) {
                Log.e("GoogleAuthPlugin", "Unexpected error", e)
                invoke.reject("Unexpected error: ${e.javaClass.name}: ${e.message}")
            }
        }
    }

    private fun handleSignIn(result: GetCredentialResponse, invoke: Invoke) {
        val credential = result.credential
        Log.i("GoogleAuthPlugin", "Credential class: ${credential.javaClass.name}")
        Log.i("GoogleAuthPlugin", "Credential type: ${credential.type}")
        Log.i("GoogleAuthPlugin", "Credential data keys: ${credential.data.keySet()}")

        // Try to parse as GoogleIdTokenCredential from the data bundle directly
        // This works regardless of the credential wrapper class
        try {
            val googleIdTokenCredential = GoogleIdTokenCredential.createFrom(credential.data)
            val idToken = googleIdTokenCredential.idToken
            Log.i("GoogleAuthPlugin", "Successfully extracted ID token")
            val ret = JSObject()
            ret.put("token", idToken)
            invoke.resolve(ret)
            return
        } catch (e: Exception) {
            Log.w("GoogleAuthPlugin", "createFrom failed: ${e.message}, trying fallback...")
        }

        // Fallback: try to get the token directly from the data bundle
        val idToken = credential.data.getString("com.google.android.libraries.identity.googleid.BUNDLE_KEY_ID_TOKEN")
        if (idToken != null) {
            Log.i("GoogleAuthPlugin", "Got token from bundle key fallback")
            val ret = JSObject()
            ret.put("token", idToken)
            invoke.resolve(ret)
            return
        }

        // Last resort — dump all bundle keys for debugging
        val allKeys = credential.data.keySet().joinToString(", ")
        Log.e("GoogleAuthPlugin", "Could not extract token. Bundle keys: $allKeys")
        invoke.reject("Could not extract token. Credential type: ${credential.type}, class: ${credential.javaClass.name}, keys: $allKeys")
    }
}
