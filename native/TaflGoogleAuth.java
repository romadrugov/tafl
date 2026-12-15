package com.taflclub;

import android.os.CancellationSignal;
import androidx.core.content.ContextCompat;
import androidx.credentials.ClearCredentialStateRequest;
import androidx.credentials.Credential;
import androidx.credentials.CredentialManager;
import androidx.credentials.CredentialManagerCallback;
import androidx.credentials.CustomCredential;
import androidx.credentials.GetCredentialRequest;
import androidx.credentials.GetCredentialResponse;
import androidx.credentials.exceptions.ClearCredentialException;
import androidx.credentials.exceptions.GetCredentialCancellationException;
import androidx.credentials.exceptions.GetCredentialException;
import androidx.credentials.exceptions.NoCredentialException;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.libraries.identity.googleid.GetGoogleIdOption;
import com.google.android.libraries.identity.googleid.GetSignInWithGoogleOption;
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential;

@CapacitorPlugin(name = "TaflGoogleAuth")
public class TaflGoogleAuth extends Plugin {
    // Public OAuth client ID, not a secret. The Android OAuth client in the same
    // Google Cloud project authorizes com.taflclub and the release signing SHA-1.
    private static final String WEB_CLIENT_ID = "59647978220-70c4rapj9ogaoeq4fo335k1c8iar6ie2.apps.googleusercontent.com";

    @PluginMethod
    public void signIn(PluginCall call) {
        String nonce = call.getString("nonce");
        if (nonce == null || !nonce.matches("[a-f0-9]{64}")) {
            call.reject("Invalid nonce", "INVALID_NONCE");
            return;
        }
        if (!"com.taflclub".equals(getContext().getPackageName())) {
            call.reject("Native Google sign-in is not configured for this package", "UNAVAILABLE");
            return;
        }
        getActivity().runOnUiThread(() -> {
            try {
                CredentialManager manager = CredentialManager.create(getActivity());
                requestGoogle(manager, nonce, call, false);
            } catch (Exception e) {
                call.reject("Google sign-in unavailable", "UNAVAILABLE");
            }
        });
    }

    private void requestGoogle(CredentialManager manager, String nonce, PluginCall call, boolean explicitFallback) {
        try {
            GetCredentialRequest.Builder request = new GetCredentialRequest.Builder();
            if (explicitFallback) {
                request.addCredentialOption(new GetSignInWithGoogleOption.Builder(WEB_CLIENT_ID)
                        .setNonce(nonce).build());
            } else {
                request.addCredentialOption(new GetGoogleIdOption.Builder()
                        .setServerClientId(WEB_CLIENT_ID)
                        .setFilterByAuthorizedAccounts(false)
                        .setAutoSelectEnabled(false)
                        .setNonce(nonce).build());
            }
            manager.getCredentialAsync(getActivity(), request.build(), new CancellationSignal(),
                        ContextCompat.getMainExecutor(getActivity()),
                        new CredentialManagerCallback<GetCredentialResponse, GetCredentialException>() {
                            @Override public void onResult(GetCredentialResponse response) {
                                try {
                                    Credential credential = response.getCredential();
                                    if (!(credential instanceof CustomCredential) ||
                                            !GoogleIdTokenCredential.TYPE_GOOGLE_ID_TOKEN_CREDENTIAL.equals(credential.getType())) {
                                        call.reject("Unexpected credential", "INVALID_CREDENTIAL");
                                        return;
                                    }
                                    GoogleIdTokenCredential google = GoogleIdTokenCredential.createFrom(credential.getData());
                                    JSObject result = new JSObject();
                                    result.put("idToken", google.getIdToken());
                                    call.resolve(result);
                                } catch (Exception e) {
                                    call.reject("Invalid Google credential", "INVALID_CREDENTIAL");
                                }
                            }
                            @Override public void onError(GetCredentialException e) {
                                if (e instanceof GetCredentialCancellationException) {
                                    call.reject("CANCELLED", "CANCELLED");
                                } else if (e instanceof NoCredentialException && !explicitFallback) {
                                    // Devices without a usable saved credential can still add/sign in to Google.
                                    requestGoogle(manager, nonce, call, true);
                                } else {
                                    call.reject("Google sign-in failed", "GOOGLE_SIGN_IN_FAILED");
                                }
                            }
                        });
        } catch (Exception e) {
            call.reject("Google sign-in unavailable", "UNAVAILABLE");
        }
    }

    @PluginMethod
    public void clear(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            try {
                CredentialManager.create(getActivity()).clearCredentialStateAsync(
                        new ClearCredentialStateRequest(), new CancellationSignal(),
                        ContextCompat.getMainExecutor(getActivity()),
                        new CredentialManagerCallback<Void, ClearCredentialException>() {
                            @Override public void onResult(Void result) { call.resolve(); }
                            @Override public void onError(ClearCredentialException error) { call.resolve(); }
                        });
            } catch (Exception e) {
                call.resolve();
            }
        });
    }
}
