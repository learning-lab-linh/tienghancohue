"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { isImmersiveRoute } from "@/app/immersive-route";
import {
  shadowingIntroStorageKey,
  shouldAutoShowShadowingIntro,
} from "@/app/shadowing-intro";

export function ShadowingIntroPrompt() {
  const pathname = usePathname();
  const immersive = isImmersiveRoute(pathname);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (immersive) return;
    const show = shouldAutoShowShadowingIntro({
      stored: window.localStorage.getItem(shadowingIntroStorageKey),
      pathname,
    });
    if (!show) return;

    const timer = window.setTimeout(() => dialogRef.current?.showModal(), 350);
    return () => window.clearTimeout(timer);
  }, [immersive, pathname]);

  return null;
}
