import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  markShadowingIntroSeen,
  shadowingIntroCopy,
  shadowingIntroHref,
  shadowingIntroSeenValue,
  shadowingIntroStorageKey,
  shouldAutoShowShadowingIntro,
  shouldHoldHomePromptsForShadowingIntro,
} from "./shadowing-intro";

const projectFile = (path: string) => readFileSync(join(process.cwd(), path), "utf8");

describe("shadowing intro dialog", () => {
  it("auto-opens once on the home page until dismissed", () => {
    expect(shouldAutoShowShadowingIntro({ stored: null, pathname: "/" })).toBe(true);
    expect(shouldAutoShowShadowingIntro({ stored: "", pathname: "/" })).toBe(true);
    expect(shouldAutoShowShadowingIntro({ stored: shadowingIntroSeenValue, pathname: "/" })).toBe(false);
    expect(shouldAutoShowShadowingIntro({ stored: null, pathname: "/study" })).toBe(false);
    expect(shouldAutoShowShadowingIntro({ stored: null, pathname: "/study/shadowing" })).toBe(false);
    expect(shadowingIntroStorageKey).toBe("topik-shadowing-intro-seen");
    expect(shadowingIntroHref).toBe("/study/shadowing");
  });

  it("holds the install guide and welcome tour while the home intro is pending", () => {
    expect(shouldHoldHomePromptsForShadowingIntro(null, "/")).toBe(true);
    expect(shouldHoldHomePromptsForShadowingIntro(shadowingIntroSeenValue, "/")).toBe(false);
    expect(shouldHoldHomePromptsForShadowingIntro(null, "/study")).toBe(false);
  });

  it("invites visitors to try Shadowing in Vietnamese", () => {
    expect(shadowingIntroCopy).toMatchObject({
      eyebrow: "MỚI RA MẮT",
      title: "Shadowing phim Hàn",
      tryLabel: "Xem thử",
      laterLabel: "Để sau",
    });
    expect(shadowingIntroCopy.description).toMatch(/chức năng/i);
    expect(shadowingIntroCopy.description).toMatch(/xem thử|nói theo/i);
  });

  it("remembers dismissal in storage", () => {
    const storage = new Map<string, string>();
    markShadowingIntroSeen({
      getItem: (key) => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
    });
    expect(storage.get(shadowingIntroStorageKey)).toBe(shadowingIntroSeenValue);
  });

  it("mounts from the root layout and waits behind other first-visit prompts", () => {
    expect(projectFile("app/layout.tsx")).toContain("<ShadowingIntroPrompt />");
    expect(projectFile("components/shadowing-intro-prompt.tsx")).toContain("showModal");
    expect(projectFile("components/pwa-install-prompt.tsx")).toContain("shouldHoldHomePromptsForShadowingIntro");
    expect(projectFile("components/welcome-tour.tsx")).toContain("shouldHoldHomePromptsForShadowingIntro");
    expect(projectFile("app/shadowing-intro-dialog.tsx")).toContain("href={shadowingIntroHref}");
  });
});
