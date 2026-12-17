import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  applyWatchLandscape,
  clearWatchLandscape,
  isPortraitCinemaViewport,
  portraitCinemaQuery,
  toggleCinemaFullscreen,
} from "./cinema-orientation";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function stubViewport(portrait: boolean) {
  vi.stubGlobal("window", {
    matchMedia: (query: string) => ({
      matches: portrait && query === portraitCinemaQuery,
    }),
  });
}

function stubFullscreen(element: Element | null, exitFullscreen = vi.fn().mockResolvedValue(undefined)) {
  vi.stubGlobal("document", {
    fullscreenElement: element,
    exitFullscreen,
  });
  return { exitFullscreen };
}

function stubOrientation() {
  const lock = vi.fn().mockResolvedValue(undefined);
  const unlock = vi.fn();
  vi.stubGlobal("screen", { orientation: { lock, unlock } });
  return { lock, unlock };
}

describe("cinema orientation", () => {
  it("detects a portrait phone viewport", () => {
    stubViewport(true);
    expect(isPortraitCinemaViewport()).toBe(true);
    stubViewport(false);
    expect(isPortraitCinemaViewport()).toBe(false);
  });

  it("enters fullscreen and locks landscape on a portrait phone", async () => {
    const stage = { requestFullscreen: vi.fn().mockResolvedValue(undefined) } as unknown as HTMLElement;
    stubViewport(true);
    stubFullscreen(null);
    const { lock, unlock } = stubOrientation();
    await expect(toggleCinemaFullscreen(stage)).resolves.toBe("entered");
    expect(stage.requestFullscreen).toHaveBeenCalledOnce();
    expect(lock).toHaveBeenCalledWith("landscape");
    expect(unlock).not.toHaveBeenCalled();
  });

  it("exits fullscreen and unlocks orientation when already cinema", async () => {
    const stage = { requestFullscreen: vi.fn() } as unknown as HTMLElement;
    stubViewport(true);
    const { exitFullscreen } = stubFullscreen(stage);
    const { lock, unlock } = stubOrientation();
    await expect(toggleCinemaFullscreen(stage)).resolves.toBe("exited");
    expect(stage.requestFullscreen).not.toHaveBeenCalled();
    expect(exitFullscreen).toHaveBeenCalledOnce();
    expect(lock).not.toHaveBeenCalled();
    expect(unlock).toHaveBeenCalledOnce();
  });

  it("still enters fullscreen when landscape lock is missing or rejected", async () => {
    const stage = { requestFullscreen: vi.fn().mockResolvedValue(undefined) } as unknown as HTMLElement;
    stubViewport(true);
    stubFullscreen(null);
    vi.stubGlobal("screen", { orientation: { lock: vi.fn().mockRejectedValue(new Error("denied")) } });
    await expect(toggleCinemaFullscreen(stage)).resolves.toBe("entered");
    expect(stage.requestFullscreen).toHaveBeenCalledOnce();
  });

  it("does not lock orientation when the phone is already landscape", async () => {
    const stage = { requestFullscreen: vi.fn().mockResolvedValue(undefined) } as unknown as HTMLElement;
    stubViewport(false);
    stubFullscreen(null);
    const { lock } = stubOrientation();
    await expect(toggleCinemaFullscreen(stage)).resolves.toBe("entered");
    expect(lock).not.toHaveBeenCalled();
  });

  it("swallows fullscreen errors when opening watch layout on a phone", async () => {
    const stage = {
      requestFullscreen: vi.fn().mockRejectedValue(new Error("blocked")),
    } as unknown as HTMLElement;
    stubViewport(true);
    stubFullscreen(null);
    stubOrientation();
    await expect(applyWatchLandscape(stage)).resolves.toBeUndefined();
  });

  it("clears landscape lock and fullscreen when leaving watch layout", async () => {
    const stage = {} as HTMLElement;
    const { exitFullscreen } = stubFullscreen(stage);
    const { unlock } = stubOrientation();
    await clearWatchLandscape(stage);
    expect(unlock).toHaveBeenCalledOnce();
    expect(exitFullscreen).toHaveBeenCalledOnce();
  });

  it("opens fullscreen and locks landscape when switching to watch on a phone", async () => {
    const stage = { requestFullscreen: vi.fn().mockResolvedValue(undefined) } as unknown as HTMLElement;
    stubViewport(true);
    stubFullscreen(null);
    const { lock } = stubOrientation();
    await applyWatchLandscape(stage);
    expect(stage.requestFullscreen).toHaveBeenCalledOnce();
    expect(lock).toHaveBeenCalledWith("landscape");
  });

  it("rotates portrait cinema instead of letterboxing a 16:9 strip", () => {
    const css = readFileSync("app/study/shadowing/shadowing.module.css", "utf8");
    expect(css).toContain("@media (max-width: 959px) and (orientation: portrait)");
    expect(css).toContain("rotate(90deg)");
    expect(css).not.toContain("keep the stage 16:9 so contain video fills the box");
  });
});
