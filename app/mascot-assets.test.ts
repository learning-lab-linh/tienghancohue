import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { getCatalogHeroAsset, mascotAssets } from "./mascot-assets";

describe("mascot assets", () => {
  it("publishes every configured mascot with accessible text", () => {
    for (const asset of Object.values(mascotAssets)) {
      expect(asset.src).toMatch(/^(?:https:\/\/media\.topik\.today)?\/mascots\/.+\.(?:webp|png)$/);
      expect(asset.alt.trim().length).toBeGreaterThan(0);
      const localPath = asset.src.startsWith("https://")
        ? join(process.cwd(), "assets", new URL(asset.src).pathname)
        : join(process.cwd(), "public", asset.src);
      expect(existsSync(localPath)).toBe(true);
      expect(asset.width).toBeGreaterThan(0);
      expect(asset.height).toBeGreaterThan(0);
    }
  });

  it("uses the composed TOPIK artwork for the exam catalog hero", () => {
    expect(getCatalogHeroAsset("exams")).toBe(mascotAssets.hero);
    expect(getCatalogHeroAsset("study")).toBe(mascotAssets.studying);
    expect(getCatalogHeroAsset("vocabulary")).toBe(mascotAssets.thinking);
  });

  it("uses dedicated mascot artwork for games and flashcards", () => {
    expect(mascotAssets).toHaveProperty("gameHero");
    expect(mascotAssets).toHaveProperty("flashcardHero");

    const gamesPage = readFileSync(join(process.cwd(), "app/study/games/games-page-frame.tsx"), "utf8");
    const flashcardsPage = readFileSync(join(process.cwd(), "app/study/flashcards/page.tsx"), "utf8");
    expect(gamesPage).toContain("mascotAssets.gameHero");
    expect(flashcardsPage).toContain("mascotAssets.flashcardHero");
  });

  it("publishes a dedicated welcome mascot for the login gate", () => {
    expect(mascotAssets).toHaveProperty("loginHero");
  });

  it("publishes a dedicated mascot for support and error reports", () => {
    expect(mascotAssets).toHaveProperty("supportHero");
  });

  it("publishes every installable-app icon declared by the web manifest", () => {
    const manifest = JSON.parse(readFileSync(join(process.cwd(), "public/site.webmanifest"), "utf8")) as {
      icons: Array<{ src: string }>;
    };

    for (const icon of manifest.icons) {
      expect(existsSync(join(process.cwd(), "public", icon.src))).toBe(true);
      expect(icon.src).toMatch(/android-chrome-(?:192x192|512x512)\.png$/);
    }

    const layout = readFileSync(join(process.cwd(), "app/layout.tsx"), "utf8");
    expect(layout).toContain("/brand/apple-touch-icon.png");

    const serviceWorker = readFileSync(join(process.cwd(), "public/sw.js"), "utf8");
    for (const icon of manifest.icons) expect(serviceWorker).toContain(icon.src);
  });

  it("publishes distinct mascot reactions for game feedback", () => {
    expect(mascotAssets).toHaveProperty("gameCelebration");
    expect(mascotAssets).toHaveProperty("gamePersonalBest");
    expect(mascotAssets).toHaveProperty("gameEncouragement");
    expect(mascotAssets).toHaveProperty("gameTimeout");
  });
});
