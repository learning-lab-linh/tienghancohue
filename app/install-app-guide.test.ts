import { describe, expect, it } from "vitest";
import {
  installGuideSeenValue,
  installGuideStorageKey,
  shouldAutoShowInstallGuide,
} from "./install-app-guide";

describe("install app guide", () => {
  it("auto-opens only on first browser visit in production", () => {
    expect(shouldAutoShowInstallGuide({ stored: null, standalone: false, production: true })).toBe(true);
    expect(shouldAutoShowInstallGuide({ stored: installGuideSeenValue, standalone: false, production: true })).toBe(false);
    expect(shouldAutoShowInstallGuide({ stored: null, standalone: true, production: true })).toBe(false);
    expect(shouldAutoShowInstallGuide({ stored: null, standalone: false, production: false })).toBe(false);
    expect(installGuideStorageKey).toBe("topik-install-guide-seen");
  });
});
