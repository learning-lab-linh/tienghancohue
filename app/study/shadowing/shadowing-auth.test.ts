import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("shadowing playback auth", () => {
  it("gates the player behind login when media is served from R2", () => {
    const page = readFileSync("app/study/shadowing/page.tsx", "utf8");
    const player = readFileSync("app/study/shadowing/shadowing-player.tsx", "utf8");
    expect(page).toContain("<ShadowingAuthGate>");
    expect(player).toContain("useSignedMedia");
    expect(player).not.toContain("src={lesson.media}");
    const signing = readFileSync("lib/signed-media.ts", "utf8");
    const hook = signing.slice(signing.indexOf("export function useSignedMedia"), signing.indexOf("export function signedUrl"));
    expect(hook).toContain("onAuthStateChanged");
    expect(hook).not.toContain("currentUser");
  });
});
