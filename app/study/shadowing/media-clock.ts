export type VideoFrameClock = { mediaTime: number; observedAt: number };

/** Prefer the presented video frame when WebKit's currentTime updates in steps. */
export function playbackClockTime(
  currentTime: number,
  frame: VideoFrameClock | null,
  now: number,
  playbackRate: number,
  paused: boolean,
  seeking: boolean,
) {
  if (paused || seeking || !frame) return currentTime;
  const age = now - frame.observedAt;
  if (age < 0 || age > 120) return currentTime;
  const frameTime = frame.mediaTime + age * playbackRate / 1000;
  // A recent seek may have changed currentTime before the next video frame arrives.
  if (frameTime - currentTime > 1.5) return currentTime;
  return Math.max(currentTime, frameTime);
}
