// Google sign-in for the Outbreak console, the same way the PawRise console signs in: Firebase Auth
// in the PawRise project (pawrise-social-2026), Google popup with an account picker, a session that
// lasts only for this browser tab. These are Firebase's public web client values, not credentials;
// PawRise serves the same ones from its own /api/config, which only answers on its own domain.
// Only iftat100@gmail.com gets data: the tto-console function checks the ID token itself.
import { initializeApp } from "firebase/app";
import { browserSessionPersistence, getAuth, GoogleAuthProvider, onAuthStateChanged, setPersistence, signInWithPopup, signOut } from "firebase/auth";

const FIREBASE = {
  apiKey: "AIzaSyA2MmuL99vUZ-ktd38_s2ZL7-exyTdrQ9o",
  appId: "1:982483093009:web:4e30b129c34b8642f5d3b0",
  projectId: "pawrise-social-2026",
  authDomain: "pawrise-social-2026.firebaseapp.com",
};

let auth;

/** Starts Firebase Auth and reports the signed-in user (or null) now and on every change. */
export async function bootAuth(callback) {
  auth ??= getAuth(initializeApp(FIREBASE));
  await setPersistence(auth, browserSessionPersistence);
  return onAuthStateChanged(auth, callback);
}

export function signIn() {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  return signInWithPopup(auth, provider);
}

export function signOutUser() {
  return auth ? signOut(auth) : Promise.resolve();
}

/** The signed-in user's Firebase ID token; `renew` forces a fresh one from Firebase. */
export async function idToken(renew = false) {
  const user = auth?.currentUser;
  return user ? user.getIdToken(renew) : "";
}

/** Plain-English text for the popup errors the owner can actually run into. */
export function signInError(err) {
  switch (err?.code) {
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return "";
    case "auth/popup-blocked":
      return "The browser blocked the sign-in window. Allow pop-ups for this site and try again.";
    case "auth/unauthorized-domain":
      return "Google sign-in is not enabled for this address yet.";
    case "auth/network-request-failed":
      return "Google sign-in could not be reached. Check the connection and try again.";
    default:
      return err?.message || "Sign-in failed. Try again.";
  }
}
