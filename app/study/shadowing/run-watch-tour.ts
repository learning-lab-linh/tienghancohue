"use client";

import { driver } from "driver.js";
import "driver.js/dist/driver.css";
import {
  shadowingWatchTourDone,
  shadowingWatchTourOptions,
  shadowingWatchTourStorageKey,
  shouldStartShadowingWatchTour,
} from "./watch-tour";

let activeTour: ReturnType<typeof driver> | undefined;
let persistOnDestroy = true;

export function stopShadowingWatchTour(options?: { persist?: boolean }) {
  if (options && "persist" in options) persistOnDestroy = Boolean(options.persist);
  activeTour?.destroy();
  activeTour = undefined;
  document.querySelectorAll(".driver-popover, .driver-overlay").forEach((node) => node.remove());
  document.body.classList.remove("driver-active", "driver-fade", "driver-no-scroll");
  persistOnDestroy = true;
}

export function startShadowingWatchTour(options?: { force?: boolean; root?: ParentNode | Document }) {
  const root = options?.root ?? document;
  const force = options?.force ?? false;
  if (!force && !shouldStartShadowingWatchTour(window.localStorage.getItem(shadowingWatchTourStorageKey))) {
    return false;
  }
  stopShadowingWatchTour({ persist: false });
  persistOnDestroy = true;
  const tour = driver({
    ...shadowingWatchTourOptions(root),
    animate: !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    onDestroyed: () => {
      if (activeTour === tour) activeTour = undefined;
      if (persistOnDestroy) window.localStorage.setItem(shadowingWatchTourStorageKey, shadowingWatchTourDone);
      persistOnDestroy = true;
    },
  });
  activeTour = tour;
  tour.drive();
  return true;
}
