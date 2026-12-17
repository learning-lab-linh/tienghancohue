"use client";

import { onAuthStateChanged } from "firebase/auth";
import { LogIn, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { isImmersiveRoute } from "@/app/immersive-route";
import { getFirebaseAuth, signInWithGoogle } from "@/lib/firebase";
import {
  loginPromptDismissedKey,
  loginPromptStartedAtKey,
  remainingLoginPromptDelay,
  shouldShowLoginPrompt,
} from "@/lib/delayed-login";

type SessionStatus = "unknown" | "unavailable" | "signedOut" | "signedIn";

function visitStartedAt(now: number) {
  try {
    const stored = Number(window.sessionStorage.getItem(loginPromptStartedAtKey));
    if (Number.isFinite(stored) && stored > 0 && stored <= now) return stored;
    window.sessionStorage.setItem(loginPromptStartedAtKey, String(now));
  } catch {
    // Browsers with blocked storage still receive a timer for the current page load.
  }
  return now;
}

function readDismissed() {
  try {
    return window.sessionStorage.getItem(loginPromptDismissedKey) === "1";
  } catch {
    return false;
  }
}

export function DelayedLoginPrompt({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [status, setStatus] = useState<SessionStatus>("unknown");
  const [promptDue, setPromptDue] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const visible = !isImmersiveRoute(pathname) && shouldShowLoginPrompt({
    signedOut: status === "signedOut",
    remainingMs: promptDue ? 0 : 1,
    dismissed,
  });

  useEffect(() => {
    setDismissed(readDismissed());
    const auth = getFirebaseAuth();
    if (!auth) {
      setStatus("unavailable");
      return;
    }
    return onAuthStateChanged(auth, (user) => setStatus(user ? "signedIn" : "signedOut"));
  }, []);

  useEffect(() => {
    if (status !== "signedOut" || dismissed) {
      setPromptDue(false);
      return;
    }

    const now = Date.now();
    const remaining = remainingLoginPromptDelay(visitStartedAt(now), now);
    if (remaining === 0) {
      setPromptDue(true);
      return;
    }

    const timer = window.setTimeout(() => setPromptDue(true), remaining);
    return () => window.clearTimeout(timer);
  }, [dismissed, status]);

  function dismiss() {
    setDismissed(true);
    try {
      window.sessionStorage.setItem(loginPromptDismissedKey, "1");
    } catch {
      // Private mode still hides the notice for this page load.
    }
  }

  async function handleGoogleSignIn() {
    setBusy(true);
    setNotice("");
    try {
      await signInWithGoogle();
    } catch {
      setNotice("Chưa đăng nhập được. Thử lại bằng Safari hoặc Chrome.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {children}
      {visible ? (
        <aside
          aria-labelledby="login-nudge-title"
          aria-live="polite"
          className="login-nudge"
        >
          <div>
            <p id="login-nudge-title">Giữ tiến độ học?</p>
            <span>Đăng nhập một lần để lưu điểm và từ đã nhớ. Bạn vẫn học bình thường nếu để sau.</span>
            {notice ? <p role="alert">{notice}</p> : null}
          </div>
          <div className="login-nudge-actions">
            <button disabled={busy} onClick={() => void handleGoogleSignIn()} type="button">
              <LogIn aria-hidden="true" />
              {busy ? "Đang đăng nhập…" : "Đăng nhập Google"}
            </button>
            <button onClick={dismiss} type="button">
              Để sau
            </button>
          </div>
          <button aria-label="Đóng thông báo đăng nhập" className="login-nudge-close" onClick={dismiss} type="button">
            <X aria-hidden="true" />
          </button>
        </aside>
      ) : null}
    </>
  );
}
