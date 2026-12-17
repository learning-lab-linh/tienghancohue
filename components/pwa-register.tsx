"use client";

import { useEffect, useState } from "react";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

export function PwaRegister() {
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null);
  const [updateReady, setUpdateReady] = useState(false);

  useEffect(() => {
    if (!("serviceWorker" in navigator)) {
      return;
    }

    if (process.env.NODE_ENV !== "production") {
      const cleanupDevelopmentPwa = async () => {
        const registrations = await navigator.serviceWorker.getRegistrations();
        const cacheKeys = "caches" in window ? await window.caches.keys() : [];
        const hadTopikPwa =
          registrations.some((registration) => registration.scope === `${window.location.origin}/`) ||
          cacheKeys.some((key) => key.startsWith("topik-practice-"));

        await Promise.all([
          ...registrations.map((registration) => registration.unregister()),
          ...cacheKeys
            .filter((key) => key.startsWith("topik-practice-"))
            .map((key) => window.caches.delete(key)),
        ]);

        if (hadTopikPwa && !window.sessionStorage.getItem("topik-dev-pwa-cleaned")) {
          window.sessionStorage.setItem("topik-dev-pwa-cleaned", "1");
          window.location.reload();
        }
      };

      void cleanupDevelopmentPwa();
      return;
    }

    const captureInstallPrompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as InstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", captureInstallPrompt);

    void navigator.serviceWorker.register("/sw.js", { scope: "/" }).then((registration) => {
      if (registration.waiting) setUpdateReady(true);
      registration.addEventListener("updatefound", () => {
        registration.installing?.addEventListener("statechange", () => {
          if (registration.waiting && navigator.serviceWorker.controller) {
            setUpdateReady(true);
          }
        });
      });
    });

    return () => window.removeEventListener("beforeinstallprompt", captureInstallPrompt);
  }, []);

  if (!installPrompt && !updateReady) return null;

  return (
    <aside className="pwa-actions" aria-live="polite">
      {installPrompt && (
        <button
          type="button"
          onClick={async () => {
            await installPrompt.prompt();
            await installPrompt.userChoice;
            setInstallPrompt(null);
          }}
        >
          앱 설치
        </button>
      )}
      {updateReady && (
        <button type="button" onClick={() => window.location.reload()}>
          새 버전 적용
        </button>
      )}
    </aside>
  );
}
