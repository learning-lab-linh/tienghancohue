import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  betterGameScore,
  boardWithOwnScore,
  mergeOwnScore,
  isLeaderboardGame,
  leaderboardGames,
  quizLeaderboardGame,
  rankGameScores,
  scoresFromBoard,
  visibleLeaderboard,
  rankMedal,
  type GameScore,
} from "./game-leaderboard";

const projectFile = (path: string) => readFileSync(join(process.cwd(), path), "utf8");

const entry = (uid: string, score: number, at: number, name = uid): GameScore => ({
  uid,
  name,
  photoURL: "",
  score,
  at,
});

describe("quiz leaderboard ranking", () => {
  it("ranks longer streaks first and earlier times ahead on a tie", () => {
    expect(
      rankGameScores([
        entry("b", 4, 200, "Bình"),
        entry("a", 7, 300, "An"),
        entry("c", 7, 100, "Chi"),
      ]).map(({ uid, rank }) => ({ uid, rank })),
    ).toEqual([
      { uid: "c", rank: 1 },
      { uid: "a", rank: 2 },
      { uid: "b", rank: 3 },
    ]);
  });

  it("keeps a personal best and ignores a shorter streak", () => {
    const current = entry("linh", 5, 1);
    expect(betterGameScore(undefined, entry("linh", 3, 2))).toEqual(entry("linh", 3, 2));
    expect(betterGameScore(current, entry("linh", 8, 3))).toEqual(entry("linh", 8, 3));
    expect(betterGameScore(current, entry("linh", 5, 4))).toBe(current);
    expect(betterGameScore(current, entry("linh", 2, 5))).toBe(current);
  });

  it("shows the top ten and still pins you when you sit below that", () => {
    const board = rankGameScores(Array.from({ length: 12 }, (_, index) => entry(`u${index}`, 20 - index, index + 1)));
    const visible = visibleLeaderboard(board, "u11", 10);
    expect(visible).toHaveLength(11);
    expect(visible.at(-1)).toMatchObject({ uid: "u11", rank: 12 });
    expect(visibleLeaderboard(board, "u0", 10)).toHaveLength(10);
  });

  it("adds your score when the public list does not include you yet", () => {
    const merged = mergeOwnScore([entry("a", 9, 1)], entry("linh", 2, 2));
    expect(merged.map((item) => item.uid)).toEqual(["a", "linh"]);
    expect(mergeOwnScore(merged, entry("linh", 4, 3)).find((item) => item.uid === "linh")?.score).toBe(4);
    expect(mergeOwnScore([entry("linh", 5, 1)], entry("linh", 3, 2)).find((item) => item.uid === "linh")?.score).toBe(5);
    expect(boardWithOwnScore([], entry("linh", 4, 9), "linh")).toEqual([
      { ...entry("linh", 4, 9), rank: 1 },
    ]);
  });

  it("reads a Realtime Database board snapshot into score rows", () => {
    expect(scoresFromBoard(null)).toEqual([]);
    expect(scoresFromBoard({
      linh: { uid: "linh", name: "Linh", photoURL: "", score: 6, at: 10 },
      skip: { name: "bad" },
    })).toEqual([entry("linh", 6, 10, "Linh")]);
  });

  it("gives gold, silver and bronze medals to the top three", () => {
    expect(rankMedal(1)).toEqual({ glyph: "🥇", label: "Huy chương vàng" });
    expect(rankMedal(2)).toEqual({ glyph: "🥈", label: "Huy chương bạc" });
    expect(rankMedal(3)).toEqual({ glyph: "🥉", label: "Huy chương đồng" });
    expect(rankMedal(4)).toBeUndefined();
  });
});

describe("quiz leaderboard wiring", () => {
  it("records a finished streak onto a live Realtime Database board", () => {
    const hub = projectFile("app/study/games/vocabulary-game-hub.tsx");
    const scores = projectFile("lib/game-scores.ts");
    expect(quizLeaderboardGame).toBe("quiz");
    expect(leaderboardGames).toEqual([
      "quiz",
      "antonym",
      "synonym",
      "hanja",
      "grammar-meaning",
      "grammar-reverse",
      "grammar-example",
      "grammar-tip",
    ]);
    expect(isLeaderboardGame("hanja")).toBe(true);
    expect(isLeaderboardGame("memory")).toBe(false);
    expect(hub).toContain("<GameLeaderboard");
    expect(hub).toContain("onFinished");
    expect(hub).toContain("leaderboardGame");
    expect(scores).toContain("getFirebaseDatabase");
    expect(scores).toContain("onValue");
    expect(scores).toContain("`leaderboards/${game}`");
    expect(scores).toContain("isLeaderboardGame");
    expect(projectFile("database.rules.json")).toContain("$game");
    expect(projectFile("database.rules.json")).toContain("hanja");
    expect(projectFile("database.rules.json")).toContain("grammar-meaning");
    expect(projectFile("firebase.json")).toContain("database.rules.json");
    expect(projectFile("firestore.rules")).not.toContain("leaderboards");
    expect(projectFile("app/study/games/game-leaderboard-panel.tsx")).toContain("watchQuizLeaderboard(");
    expect(projectFile("app/study/games/game-leaderboard-panel.tsx")).toContain("game,");
    expect(projectFile("app/study/games/game-leaderboard-panel.tsx")).toContain("boardWithOwnScore");
    expect(projectFile("app/study/games/game-leaderboard-panel.tsx")).toContain("latestScore.score <= 0");
    expect(projectFile("app/study/games/game-leaderboard-panel.tsx")).toContain("loadError");
    expect(projectFile("app/study/games/game-leaderboard-panel.tsx")).toContain("uid");
    expect(projectFile("app/study/games/vocabulary-game-hub.tsx")).toContain("Cần ít nhất 1 câu đúng");
  });
});
