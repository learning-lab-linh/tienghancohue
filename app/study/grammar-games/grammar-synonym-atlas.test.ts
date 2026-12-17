import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { compactGrammarPatternLabel } from "./grammar-synonym-atlas-utils";
import { grammarSynonymGroups } from "../games/vocabulary-game-data";

describe("grammar synonym atlas", () => {
  it("shortens pattern labels for chain display", () => {
    expect(compactGrammarPatternLabel("-자마자")).toBe("자마자");
    expect(compactGrammarPatternLabel("-는 대로")).toBe("는 대로");
    expect(compactGrammarPatternLabel("-기가 무섭게")).toBe("기가 무섭게");
    expect(compactGrammarPatternLabel("-는 바람에")).toBe("는 바람에");
    expect(compactGrammarPatternLabel("-느라고")).toBe("느라고");
    expect(compactGrammarPatternLabel("-는 통에")).toBe("는 통에");
    expect(compactGrammarPatternLabel("-(으)ㄴ/는 탓에")).toBe("(으)ㄴ/는 탓에");
  });

  it("ships group titles for atlas cards", () => {
    expect(grammarSynonymGroups.every((group) => group.groupNumber && group.groupTitle)).toBe(true);
    expect(grammarSynonymGroups.find((group) => group.term === "-자마자")).toMatchObject({
      groupNumber: 9,
      groupTitle: "NGAY SAU KHI",
    });
    expect(grammarSynonymGroups.find((group) => group.term === "-는 바람에")).toMatchObject({
      groupTitle: "NGUYÊN NHÂN TIÊU CỰC",
    });
  });

  it("renders the atlas on its own lobby tab", () => {
    const gamesLobby = readFileSync(join(process.cwd(), "app/study/grammar-games/page.tsx"), "utf8");
    const atlasPage = readFileSync(join(process.cwd(), "app/study/grammar-games/atlas/page.tsx"), "utf8");
    expect(gamesLobby).not.toContain("GrammarSynonymAtlas");
    expect(gamesLobby).toContain("GrammarGamesLobbyTabs");
    expect(atlasPage).toContain("GrammarSynonymAtlas");
    expect(atlasPage).toContain("grammar-synonym-atlas");
  });
});
