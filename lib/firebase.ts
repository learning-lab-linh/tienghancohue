import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { getAnalytics, isSupported, type Analytics } from "firebase/analytics";
import { GoogleAuthProvider, createUserWithEmailAndPassword, getAuth, getRedirectResult, signInWithEmailAndPassword, signInWithPopup, signOut, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";
import { getDatabase, type Database } from "firebase/database";
import { isEmbeddedBrowser } from "./auth-browser";

export function readFirebaseConfig() {
  return {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY ?? "",
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ?? "",
    databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL ?? "",
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? "",
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ?? "",
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? "",
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID ?? "",
    measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
  };
}

export function getFirebaseApp(): FirebaseApp | undefined {
  if (getApps().length > 0) return getApp();
  if (!process.env.NEXT_PUBLIC_FIREBASE_API_KEY) return undefined;
  return initializeApp(readFirebaseConfig());
}

export function getFirebaseAuth(): Auth | undefined {
  const app = getFirebaseApp();
  if (!app) return undefined;
  return getAuth(app);
}

export function getFirebaseFirestore(): Firestore | undefined {
  const app = getFirebaseApp();
  if (!app) return undefined;
  return getFirestore(app);
}

export function getFirebaseDatabase(): Database | undefined {
  const app = getFirebaseApp();
  if (!app || !process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL) return undefined;
  return getDatabase(app);
}

export class EmbeddedBrowserLoginError extends Error {
  constructor() {
    super("Trình duyệt trong app không hỗ trợ đăng nhập Google.");
    this.name = "EmbeddedBrowserLoginError";
  }
}

export async function signInWithGoogle() {
  const auth = getFirebaseAuth();
  if (!auth) throw new Error("Firebase chưa cấu hình");
  if (typeof navigator !== "undefined" && isEmbeddedBrowser(navigator.userAgent)) {
    throw new EmbeddedBrowserLoginError();
  }
  return signInWithPopup(auth, new GoogleAuthProvider());
}

export async function completePendingGoogleSignIn() {
  const auth = getFirebaseAuth();
  if (!auth) return;
  try {
    await getRedirectResult(auth);
  } catch {
    // In-app browsers clear sessionStorage, so a leftover redirect cannot finish.
  }
}

export async function signInWithEmailPassword(email: string, password: string) {
  const auth = getFirebaseAuth();
  if (!auth) throw new Error("Firebase chưa cấu hình");
  return signInWithEmailAndPassword(auth, email.trim(), password);
}

export async function registerWithEmailPassword(email: string, password: string) {
  const auth = getFirebaseAuth();
  if (!auth) throw new Error("Firebase chưa cấu hình");
  return createUserWithEmailAndPassword(auth, email.trim(), password);
}

export async function signOutUser() {
  const auth = getFirebaseAuth();
  if (!auth) return;
  await signOut(auth);
}

export async function initFirebaseAnalytics(): Promise<Analytics | undefined> {
  if (typeof window === "undefined") return undefined;
  const app = getFirebaseApp();
  if (!app || !(await isSupported())) return undefined;
  return getAnalytics(app);
}
