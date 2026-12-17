/** Installed PWA and mobile browsers block autoplay and often break audio after backgrounding. */
export function prefersManualMediaStart() {
  if (typeof window === "undefined") return true;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    /iPhone|iPad|iPod|Android/i.test(navigator.userAgent)
  );
}

export function recoverHtmlMedia(media: HTMLMediaElement | null) {
  if (!media?.error) return;
  media.load();
}

/** Reload media after iOS PWA resume or bfcache restore instead of requiring reinstall. */
export function bindMediaRecovery(media: HTMLMediaElement | null, onWake?: () => void) {
  if (!media || typeof window === "undefined") return () => {};
  const wake = () => {
    recoverHtmlMedia(media);
    onWake?.();
  };
  const onVisible = () => {
    if (document.visibilityState === "visible") wake();
  };
  window.addEventListener("pageshow", wake);
  document.addEventListener("visibilitychange", onVisible);
  return () => {
    window.removeEventListener("pageshow", wake);
    document.removeEventListener("visibilitychange", onVisible);
  };
}

export async function playHtmlMedia(media: HTMLMediaElement) {
  if (!media.currentSrc && !media.src) throw new Error("media-source-missing");
  if (media.error) media.load();
  if (media.readyState === 0) media.load();
  await media.play();
}
