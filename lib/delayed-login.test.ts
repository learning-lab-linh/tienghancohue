import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  loginPromptDelayMs,
  remainingLoginPromptDelay,
  shouldShowLoginPrompt,
} from "./delayed-login";

const projectFile = (path: string) => readFileSync(join(process.cwd(), path), "utf8");

describe("delayed login prompt", () => {
  it("waits two minutes from the first visit", () => {
    expect(loginPromptDelayMs).toBe(2 * 60 * 1000);
    expect(remainingLoginPromptDelay(1_000, 1_000)).toBe(loginPromptDelayMs);
    expect(remainingLoginPromptDelay(1_000, 61_000)).toBe(60 * 1000);
  });

  it("is due after two minutes and tolerates invalid timestamps", () => {
    expect(remainingLoginPromptDelay(1_000, 1_000 + loginPromptDelayMs)).toBe(0);
    expect(remainingLoginPromptDelay(Number.NaN, 10_000)).toBe(loginPromptDelayMs);
    expect(remainingLoginPromptDelay(20_000, 10_000)).toBe(loginPromptDelayMs);
  });

  it("only appears for signed-out visitors who have not dismissed it", () => {
    expect(shouldShowLoginPrompt({ signedOut: true, remainingMs: 0, dismissed: false })).toBe(true);
    expect(shouldShowLoginPrompt({ signedOut: true, remainingMs: 1, dismissed: false })).toBe(false);
    expect(shouldShowLoginPrompt({ signedOut: false, remainingMs: 0, dismissed: false })).toBe(false);
    expect(shouldShowLoginPrompt({ signedOut: true, remainingMs: 0, dismissed: true })).toBe(false);
  });

  it("keeps the page usable and lets the visitor skip the notice", () => {
    const prompt = projectFile("components/delayed-login-prompt.tsx");

    expect(prompt).not.toContain("LoginGate");
    expect(prompt).toContain("Để sau");
    expect(prompt).toContain("signInWithGoogle");
    expect(prompt).toContain('aria-live="polite"');
  });
});
