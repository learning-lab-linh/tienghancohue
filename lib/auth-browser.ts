export function isEmbeddedBrowser(userAgent: string) {
  return /FBAN|FBAV|FB_IAB|FB4A|FBIOS|Instagram|Line\/|Bytedance|TikTok|musical_ly|MicroMessenger|Snapchat|LinkedInApp/i.test(userAgent);
}

export function externalBrowserUrl(href: string, userAgent: string) {
  try {
    const url = new URL(href);
    const path = `${url.host}${url.pathname}${url.search}${url.hash}`;
    if (/android/i.test(userAgent)) {
      return `intent://${path}#Intent;scheme=${url.protocol.replace(":", "")};package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(href)};end`;
    }
    if (/iphone|ipad|ipod/i.test(userAgent)) {
      return `x-safari-${url.protocol}//${path}`;
    }
  } catch {
    return href;
  }
  return href;
}
