"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { isImmersiveRoute } from "@/app/immersive-route";
import { InstallAppDialog } from "@/app/install-app-dialog";
import {
  installGuideSeenEvent,
  installGuideStorageKey,
  markInstallGuideSeen,
  shouldAutoShowInstallGuide,
} from "@/app/install-app-guide";
import {
  shadowingIntroSeenEvent,
  shadowingIntroStorageKey,
  shouldHoldHomePromptsForShadowingIntro,
} from "@/app/shadowing-intro";

export function PwaInstallPrompt() {
  const pathname = usePathname();
  const immersive = isImmersiveRoute(pathname);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (immersive) return;
    let opened = false;
    const tryOpen = () => {
      if (opened) return;
      const hold = shouldHoldHomePromptsForShadowingIntro(
        window.localStorage.getItem(shadowingIntroStorageKey),
        pathname,
      );
      if (hold) return;
      const standalone = window.matchMedia("(display-mode: standalone)").matches;
      const show = shouldAutoShowInstallGuide({
        stored: window.localStorage.getItem(installGuideStorageKey),
        standalone,
        production: process.env.NODE_ENV === "production",
      });
      if (!show) return;
      dialogRef.current?.showModal();
      opened = true;
    };

    const timer = window.setTimeout(tryOpen, 500);
    window.addEventListener(shadowingIntroSeenEvent, tryOpen);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener(shadowingIntroSeenEvent, tryOpen);
    };
  }, [immersive, pathname]);

  function handleClose() {
    markInstallGuideSeen();
    window.dispatchEvent(new Event(installGuideSeenEvent));
  }

  return immersive ? null : <InstallAppDialog dialogRef={dialogRef} onClose={handleClose} />;
}
