"use client";

import { useEffect } from "react";

export function LegacyPwaCleanup() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    void (async () => {
      const registrations = await navigator.serviceWorker.getRegistrations();
      const cacheKeys = "caches" in window ? await window.caches.keys() : [];
      const hadLegacyPwa = registrations.length > 0 || cacheKeys.some((key) => key.startsWith("topik-practice-"));
      await Promise.all([
        ...registrations.map((registration) => registration.unregister()),
        ...cacheKeys.filter((key) => key.startsWith("topik-practice-")).map((key) => window.caches.delete(key)),
      ]);
      if (hadLegacyPwa && !window.sessionStorage.getItem("topik-legacy-pwa-cleaned")) {
        window.sessionStorage.setItem("topik-legacy-pwa-cleaned", "1");
        window.location.reload();
      }
    })();
  }, []);

  return null;
}
