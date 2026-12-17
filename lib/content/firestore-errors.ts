const DEFAULT_QUOTA_BACKOFF_MS = 15 * 60 * 1000;
let quotaUntil = 0;

export function isFirestoreQuotaError(error: unknown) {
  if (!error || typeof error !== "object") return false;
  const code = "code" in error ? (error as { code?: unknown }).code : undefined;
  const message = "message" in error ? String((error as { message?: unknown }).message) : "";
  return code === 8 || code === "8" || code === "resource-exhausted" || /quota exceeded/i.test(message);
}

export function firestoreQuotaBackoffActive() {
  return Date.now() < quotaUntil;
}

export function rememberFirestoreQuota(ttlMs = DEFAULT_QUOTA_BACKOFF_MS) {
  quotaUntil = Math.max(quotaUntil, Date.now() + ttlMs);
}

export function resetFirestoreQuotaBackoff() {
  quotaUntil = 0;
}

