import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  clearRememberedScope,
  parseRememberedStore,
  readRememberedScope,
  remainingItems,
  rememberTermInStore,
  rememberedFlashcardCountLabel,
  rememberedStorageKey,
  writeRememberedTerm,
  clearRememberedInStore,
  type MemoryStorage,
} from "./remembered-terms";

function memoryStorage(initial: Record<string, string> = {}): MemoryStorage {
  const data = { ...initial };
  return {
    getItem: (key) => data[key] ?? null,
    setItem: (key, value) => {
      data[key] = value;
    },
    removeItem: (key) => {
      delete data[key];
    },
  };
}

describe("remembered terms store", () => {
  it("parses a stored bank and ignores broken values", () => {
    expect(parseRememberedStore(null)["games-synonym"]).toEqual([]);
    expect(parseRememberedStore("{")["games-quiz"]).toEqual([]);
    expect(parseRememberedStore(JSON.stringify({
      "games-synonym": ["-자마자", 3, "-자마자", ""],
      extra: ["x"],
    }))["games-synonym"]).toEqual(["-자마자"]);
  });

  it("appends a unique term and can clear one scope", () => {
    const store = rememberTermInStore(parseRememberedStore(null), "games-synonym", "-기만 하다");
    expect(rememberTermInStore(store, "games-synonym", "-기만 하다")["games-synonym"]).toEqual(["-기만 하다"]);
    expect(rememberTermInStore(store, "games-synonym", "-자마자")["games-synonym"]).toEqual(["-기만 하다", "-자마자"]);
    expect(clearRememberedInStore(rememberTermInStore(store, "games-quiz", "학교"), "games-synonym")["games-quiz"]).toEqual(["학교"]);
  });

  it("reads and writes through storage without mixing scopes", () => {
    const storage = memoryStorage();
    expect(writeRememberedTerm("games-synonym", "-자마자", storage)).toEqual(["-자마자"]);
    expect(writeRememberedTerm("flashcards-vocabulary", "학교", storage)).toEqual(["학교"]);
    expect(readRememberedScope("games-synonym", storage)).toEqual(["-자마자"]);
    expect(JSON.parse(storage.getItem(rememberedStorageKey) ?? "{}")["flashcards-vocabulary"]).toEqual(["학교"]);
    expect(clearRememberedScope("games-synonym", storage)["games-synonym"]).toEqual([]);
    expect(readRememberedScope("flashcards-vocabulary", storage)).toEqual(["학교"]);
  });

  it("keeps items that are not in the remembered list", () => {
    const items = [{ term: "크다" }, { term: "작다" }, { term: "길다" }];
    expect(remainingItems(items, ["작다"], (item) => item.term).map((item) => item.term)).toEqual(["크다", "길다"]);
    expect(remainingItems(items, ["크다", "작다", "길다"], (item) => item.term)).toEqual([]);
  });

  it("labels how many vocabulary flashcards are already remembered", () => {
    expect(rememberedFlashcardCountLabel(0)).toBe("Đã nhớ 0 từ");
    expect(rememberedFlashcardCountLabel(15)).toBe("Đã nhớ 15 từ");
  });
});

describe("remembered terms wiring", () => {
  it("skips saved prompts in games and persists flashcard mastery by term", () => {
    const hub = readFileSync(join(process.cwd(), "app/study/games/vocabulary-game-hub.tsx"), "utf8");
    const session = readFileSync(join(process.cwd(), "app/study/flashcards/flashcard-session.tsx"), "utf8");
    const nav = readFileSync(join(process.cwd(), "app/catalog-mobile-nav.tsx"), "utf8");
    expect(hub).toContain("writeRememberedTerm");
    expect(hub).toContain("games-synonym");
    expect(hub).toContain("Đã nhớ");
    expect(hub).toContain("Học lại từ đầu");
    expect(session).toContain("writeRememberedTerm");
    expect(session).toContain("flashcards-vocabulary");
    expect(session).toContain("flashcards-grammar");
    expect(session).not.toContain("useState<Set<number>>");
    expect(nav).toContain("rememberedFlashcardCountLabel");
    expect(nav).toContain("flashcards-vocabulary");
  });
});
