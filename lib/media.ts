const ABSOLUTE_URL = /^https?:\/\//i;
const MEDIA_KEY = /^(shadowing|exams)\/[a-z0-9][a-z0-9._/-]*\.(mp3|mp4|m4a|wav|webm|vtt|srt|json)$/i;

export function mediaBaseUrl(base = process.env.NEXT_PUBLIC_MEDIA_URL ?? process.env.NEXT_PUBLIC_MEDIA_BASE ?? "") {
  return base.trim().replace(/\/+$/, "");
}

export function needsSignedMedia(base?: string) {
  return Boolean(mediaBaseUrl(base));
}

/** Site-relative path the player can sign or load locally. Never returns a public CDN URL. */
export function playbackMediaPath(path: string, base = mediaBaseUrl()) {
  const trimmed = path.trim();
  if (!trimmed) return trimmed;
  if (ABSOLUTE_URL.test(trimmed)) {
    try {
      const url = new URL(trimmed);
      const origin = mediaBaseUrl(base);
      if (origin && url.origin === new URL(origin).origin) return `${url.pathname}${url.search}`;
    } catch {
      return "";
    }
    return trimmed;
  }
  return `/${trimmed.replace(/^\/+/, "")}`;
}

/** R2 object key from a lesson/exam media path. Rejects anything outside the media prefixes. */
export function mediaObjectKey(path: string) {
  const trimmed = path.trim();
  if (!trimmed || trimmed.length > 400) return null;
  let pathname = trimmed;
  if (ABSOLUTE_URL.test(trimmed)) {
    try { pathname = new URL(trimmed).pathname; }
    catch { return null; }
  }
  const key = pathname.replace(/^\/+/, "").split("?")[0];
  if (key.includes("..") || key.includes("\\") || key.includes("//") || !MEDIA_KEY.test(key)) return null;
  return key;
}

/** Turn a site-relative media path into a public URL. Absolute http(s) URLs are left unchanged. */
export function getMediaUrl(path: string, base?: string) {
  const prefix = mediaBaseUrl(base);
  const trimmed = path.trim();
  if (!trimmed) return trimmed;
  if (ABSOLUTE_URL.test(trimmed)) return trimmed;
  const relative = trimmed.replace(/^\/+/, "");
  return prefix ? `${prefix}/${relative}` : `/${relative}`;
}
