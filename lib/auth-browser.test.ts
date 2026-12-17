import { describe, expect, it } from "vitest";
import { externalBrowserUrl, isEmbeddedBrowser } from "./auth-browser";

const messengerIos =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/22F76 [FBAN/MessengerForiOS;FBAV/10.0.0]";
const facebookAndroid =
  "Mozilla/5.0 (Linux; Android 15; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/126.0.0.0 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/10.0.0]";
const safariIos =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1";

describe("embedded browser login", () => {
  it("treats Messenger and Facebook in-app browsers as blocked for Google sign-in", () => {
    expect(isEmbeddedBrowser(messengerIos)).toBe(true);
    expect(isEmbeddedBrowser(facebookAndroid)).toBe(true);
    expect(isEmbeddedBrowser("Mozilla/5.0 Instagram 10.0.0")).toBe(true);
    expect(isEmbeddedBrowser(safariIos)).toBe(false);
    expect(isEmbeddedBrowser("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/126.0.0.0")).toBe(false);
  });

  it("hands Messenger users a Safari or Chrome URL instead of OAuth inside the app", () => {
    const page = "https://topik-687fe.web.app/study/games";
    expect(externalBrowserUrl(page, messengerIos)).toBe("x-safari-https://topik-687fe.web.app/study/games");
    expect(externalBrowserUrl(page, facebookAndroid)).toContain("intent://topik-687fe.web.app/study/games");
    expect(externalBrowserUrl(page, facebookAndroid)).toContain("package=com.android.chrome");
    expect(externalBrowserUrl(page, "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/126.0.0.0")).toBe(page);
  });
});
