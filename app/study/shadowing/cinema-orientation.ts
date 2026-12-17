export const portraitCinemaQuery = "(max-width: 959px) and (orientation: portrait)";

type FullscreenHost = HTMLElement & {
  webkitRequestFullscreen?: () => Promise<void> | void;
};

type FullscreenDocument = Document & {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
};

type LockableOrientation = ScreenOrientation & {
  lock?: (orientation: string) => Promise<void>;
};

export function isPortraitCinemaViewport() {
  if (typeof window === "undefined") return false;
  return window.matchMedia(portraitCinemaQuery).matches;
}

export function currentFullscreenElement() {
  const doc = document as FullscreenDocument;
  return document.fullscreenElement ?? doc.webkitFullscreenElement ?? null;
}

async function requestCinemaFullscreen(stage: HTMLElement) {
  const host = stage as FullscreenHost;
  if (typeof stage.requestFullscreen === "function") {
    await stage.requestFullscreen();
    return;
  }
  if (typeof host.webkitRequestFullscreen === "function") {
    await Promise.resolve(host.webkitRequestFullscreen());
    return;
  }
  throw new Error("fullscreen-unsupported");
}

async function exitCinemaFullscreen() {
  const doc = document as FullscreenDocument;
  if (typeof document.exitFullscreen === "function") {
    await document.exitFullscreen();
    return;
  }
  if (typeof doc.webkitExitFullscreen === "function") {
    await Promise.resolve(doc.webkitExitFullscreen());
  }
}

async function lockCinemaLandscape() {
  const orientation = screen.orientation as LockableOrientation | undefined;
  if (typeof orientation?.lock !== "function") return false;
  try {
    await orientation.lock("landscape");
    return true;
  } catch {
    return false;
  }
}

export function unlockCinemaOrientation() {
  try {
    screen.orientation?.unlock?.();
  } catch {
    // Safari throws if nothing is locked.
  }
}

export async function toggleCinemaFullscreen(stage: HTMLElement) {
  if (currentFullscreenElement()) {
    unlockCinemaOrientation();
    await exitCinemaFullscreen();
    return "exited" as const;
  }
  await requestCinemaFullscreen(stage);
  if (isPortraitCinemaViewport()) await lockCinemaLandscape();
  return "entered" as const;
}

export async function applyWatchLandscape(stage: HTMLElement) {
  if (!isPortraitCinemaViewport()) return;
  try {
    if (!currentFullscreenElement()) await requestCinemaFullscreen(stage);
    await lockCinemaLandscape();
  } catch {
    // iPhone Safari often rejects Fullscreen/orientation lock.
    // Portrait watch/fullscreen CSS still rotates the stage.
  }
}

export async function clearWatchLandscape(stage: HTMLElement) {
  unlockCinemaOrientation();
  if (currentFullscreenElement() !== stage) return;
  try {
    await exitCinemaFullscreen();
  } catch {
    // Ignore browsers that are already out of fullscreen.
  }
}
