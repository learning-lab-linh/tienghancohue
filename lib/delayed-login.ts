export const loginPromptDelayMs = 2 * 60 * 1000;
export const loginPromptStartedAtKey = "topik-login-prompt-started-at";
export const loginPromptDismissedKey = "topik-login-prompt-dismissed";

export function remainingLoginPromptDelay(startedAt: number, now = Date.now()) {
  if (!Number.isFinite(startedAt) || startedAt > now || startedAt < 0) return loginPromptDelayMs;
  return Math.max(0, loginPromptDelayMs - (now - startedAt));
}

export function shouldShowLoginPrompt({
  signedOut,
  remainingMs,
  dismissed,
}: {
  signedOut: boolean;
  remainingMs: number;
  dismissed: boolean;
}) {
  return signedOut && remainingMs === 0 && !dismissed;
}
