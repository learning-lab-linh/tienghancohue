"use client";

import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { getFirebaseAuth } from "./firebase";
import { mediaObjectKey, needsSignedMedia, playbackMediaPath } from "./media";

export function useSignedMedia(paths: readonly (string | undefined)[]) {
  const keyList = [...new Set(paths.flatMap((path) => {
    if (!path) return [];
    const key = mediaObjectKey(path);
    return key ? [key] : [];
  }))].join("|");
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [error, setError] = useState("");

  useEffect(() => {
    const keys = keyList ? keyList.split("|") : [];
    if (!keys.length) {
      setUrls({});
      setError("");
      return;
    }
    if (!needsSignedMedia()) {
      setUrls(Object.fromEntries(keys.map((key) => [key, playbackMediaPath(key)])));
      setError("");
      return;
    }
    const auth = getFirebaseAuth();
    if (!auth) {
      setError("Cần đăng nhập để phát media.");
      return;
    }
    let cancelled = false;
    let request = 0;
    const stop = onAuthStateChanged(auth, (user) => {
      const id = ++request;
      if (!user) {
        setUrls({});
        setError("Cần đăng nhập để phát media.");
        return;
      }
      void (async () => {
        try {
          const response = await fetch("/api/media/sign", {
            method: "POST",
            headers: {
              "content-type": "application/json",
              authorization: `Bearer ${await user.getIdToken()}`,
            },
            body: JSON.stringify({ keys }),
          });
          const data = await response.json().catch(() => ({})) as { urls?: Record<string, string> };
          if (cancelled || id !== request) return;
          if (!response.ok || !data.urls) {
            setError("Không mở được media. Hãy đăng nhập lại rồi thử.");
            return;
          }
          setUrls(data.urls);
          setError("");
        } catch {
          if (!cancelled && id === request) setError("Không mở được media. Hãy thử lại.");
        }
      })();
    });
    return () => {
      cancelled = true;
      stop();
    };
  }, [keyList]);

  return { urls, error };
}

export function signedUrl(urls: Record<string, string>, path: string | undefined) {
  if (!path) return "";
  const key = mediaObjectKey(path);
  return (key && urls[key]) || "";
}

export async function openSignedMedia(path: string) {
  const key = mediaObjectKey(path);
  if (!key) throw new Error("invalid");
  if (!needsSignedMedia()) {
    window.location.assign(playbackMediaPath(path));
    return;
  }
  const user = getFirebaseAuth()?.currentUser;
  if (!user) throw new Error("login");
  const response = await fetch("/api/media/sign", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${await user.getIdToken()}`,
    },
    body: JSON.stringify({ keys: [key] }),
  });
  const data = await response.json().catch(() => ({})) as { urls?: Record<string, string> };
  const url = data.urls?.[key];
  if (!response.ok || !url) throw new Error("sign");
  window.location.assign(url);
}
