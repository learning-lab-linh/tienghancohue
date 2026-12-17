import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { deleteApp, getApps } from "firebase/app";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getFirebaseApp, initFirebaseAnalytics } from "./firebase";

const projectFile = (path: string) => readFileSync(join(process.cwd(), path), "utf8");

afterEach(async () => {
  await Promise.all(getApps().map((app) => deleteApp(app)));
  vi.unstubAllEnvs();
});

describe("firebase app", () => {
  it("reads Firebase keys from public env vars instead of source", () => {
    const source = projectFile("lib/firebase.ts");
    expect(source).toContain("NEXT_PUBLIC_FIREBASE_API_KEY");
    expect(source).toContain("NEXT_PUBLIC_FIREBASE_DATABASE_URL");
    expect(source).toContain("NEXT_PUBLIC_FIREBASE_APP_ID");
    expect(source).not.toMatch(/apiKey:\s*"/);
    expect(source).not.toContain("AIza");
    expect(projectFile(".env.example")).toContain("NEXT_PUBLIC_FIREBASE_API_KEY=");
  });

  it("initializes a single shared app instance", () => {
    vi.stubEnv("NEXT_PUBLIC_FIREBASE_API_KEY", "test-key");
    vi.stubEnv("NEXT_PUBLIC_FIREBASE_PROJECT_ID", "test-project");
    expect(getFirebaseApp()).toBe(getFirebaseApp());
    expect(getApps()).toHaveLength(1);
  });

  it("skips app init when the public API key is missing", () => {
    vi.stubEnv("NEXT_PUBLIC_FIREBASE_API_KEY", "");
    expect(getFirebaseApp()).toBeUndefined();
    expect(getApps()).toHaveLength(0);
  });

  it("does not start Analytics during server-side rendering", async () => {
    vi.stubEnv("NEXT_PUBLIC_FIREBASE_API_KEY", "test-key");
    expect(await initFirebaseAnalytics()).toBeUndefined();
  });

  it("boots Analytics from the root layout on the client", () => {
    expect(existsSync(join(process.cwd(), "components/firebase-analytics.tsx"))).toBe(true);
    expect(projectFile("app/layout.tsx")).toContain("<FirebaseAnalytics />");
    expect(projectFile("components/firebase-analytics.tsx")).toContain("initFirebaseAnalytics()");
  });

  it("signs in with a popup and refuses Google OAuth inside in-app browsers", () => {
    const source = projectFile("lib/firebase.ts");
    expect(source).toContain("signInWithPopup");
    expect(source).not.toContain("signInWithRedirect");
    expect(source).toContain("isEmbeddedBrowser");
    expect(source).toContain("signInWithEmailAndPassword");
    expect(source).toContain("createUserWithEmailAndPassword");
  });
});
