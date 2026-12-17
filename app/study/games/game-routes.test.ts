import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { gameHref, gameMeta, gameModes, isGameMode } from "./game-routes";

const projectFile = (path: string) => readFileSync(join(process.cwd(), path), "utf8");

describe("game routes", () => {
  it("gives every game its own play URL", () => {
    expect(gameModes).toEqual(["quiz", "antonym", "hanja", "match", "memory"]);
    expect(gameHref("hanja")).toBe("/study/games/hanja");
    expect(isGameMode("quiz")).toBe(true);
    expect(isGameMode("leaderboard")).toBe(false);
    expect(gameModes.every((mode) => gameMeta[mode].title && gameHref(mode).startsWith("/study/games/"))).toBe(true);
  });

  it("wires the lobby and play pages to those URLs", () => {
    const lobby = projectFile("app/study/games/page.tsx");
    const play = projectFile("app/study/games/[game]/page.tsx");
    const hub = projectFile("app/study/games/vocabulary-game-hub.tsx");
    expect(lobby).toContain("GameModeNav");
    expect(lobby).toContain("is-lobby");
    expect(play).toContain("VocabularyGameHub");
    expect(play).toContain("mode={game}");
    expect(play).toContain("notFound()");
    expect(play).toContain("dynamicParams = false");
    expect(play).toContain("<GameAuthGate>");
    expect(play).toContain("play title=");
    expect(play).toContain("vocabulary-games-playbar");
    expect(play).toContain('href="/study/games"');
    expect(play).not.toContain("vocabulary-games-intro");
    expect(play).not.toMatch(/keepVocabularyWithMeanings[\s\S]*?\.slice\(/);
    expect(hub).toContain("gameHref(id)");
    expect(hub).toContain("game-lobby-card");
    expect(hub).not.toContain("<GameModeNav");
    expect(hub).not.toContain("setMode");
  });
});
