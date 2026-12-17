"use client";

import { driver } from "driver.js";
import "driver.js/dist/driver.css";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { isImmersiveRoute } from "@/app/immersive-route";
import {
  shadowingIntroSeenEvent,
  shadowingIntroStorageKey,
  shouldHoldHomePromptsForShadowingIntro,
} from "@/app/shadowing-intro";
import {
  shouldStartWelcomeTour,
  welcomeTourDone,
  welcomeTourOptions,
  welcomeTourStorageKey,
} from "@/app/welcome-tour";

let activeWelcomeTour: ReturnType<typeof driver> | undefined;

function stopWelcomeTour() {
  activeWelcomeTour?.destroy();
  activeWelcomeTour = undefined;
  document.querySelectorAll(".driver-popover, .driver-overlay").forEach((node) => node.remove());
  document.body.classList.remove("driver-active", "driver-fade", "driver-no-scroll");
}

export function WelcomeTour() {
  const pathname = usePathname();

  useEffect(() => {
    if (isImmersiveRoute(pathname)) {
      stopWelcomeTour();
      return;
    }

    let cancelled = false;
    let save = true;

    const startTour = () => {
      const shadowingIntroSeen = !shouldHoldHomePromptsForShadowingIntro(
        window.localStorage.getItem(shadowingIntroStorageKey),
        pathname,
      );
      if (
        cancelled
        || !shouldStartWelcomeTour(window.localStorage.getItem(welcomeTourStorageKey), true, shadowingIntroSeen)
      ) return;
      stopWelcomeTour();
      const tour = driver({
        ...welcomeTourOptions(document),
        animate: !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
        onDestroyed: () => {
          if (activeWelcomeTour === tour) activeWelcomeTour = undefined;
          if (save) window.localStorage.setItem(welcomeTourStorageKey, welcomeTourDone);
        },
      });
      activeWelcomeTour = tour;
      tour.drive();
    };

    const timer = window.setTimeout(startTour, 450);
    window.addEventListener(shadowingIntroSeenEvent, startTour);

    return () => {
      cancelled = true;
      save = false;
      window.clearTimeout(timer);
      window.removeEventListener(shadowingIntroSeenEvent, startTour);
    };
  }, [pathname]);

  return null;
}
