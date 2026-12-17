import { describe, expect, it, vi } from "vitest";
import { playHtmlMedia, prefersManualMediaStart } from "./media-playback";

describe("prefersManualMediaStart", () => {
  it("returns true on iPhone user agents", () => {
    vi.stubGlobal("navigator", { userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)" });
    vi.stubGlobal("window", { matchMedia: () => ({ matches: false }) });
    expect(prefersManualMediaStart()).toBe(true);
  });

  it("returns true in installed PWA", () => {
    vi.stubGlobal("navigator", { userAgent: "Mozilla/5.0" });
    vi.stubGlobal("window", { matchMedia: () => ({ matches: true }) });
    expect(prefersManualMediaStart()).toBe(true);
  });
});

describe("playHtmlMedia", () => {
  it("does not call play when the media element has no source yet", async () => {
    const media = {
      error: null,
      readyState: 0,
      load: vi.fn(),
      play: vi.fn(),
    } as unknown as HTMLMediaElement;

    await expect(playHtmlMedia(media)).rejects.toThrow("media-source-missing");
    expect(media.load).not.toHaveBeenCalled();
    expect(media.play).not.toHaveBeenCalled();
  });
});
