export type GameScore = {
  uid: string;
  name: string;
  photoURL: string;
  score: number;
  at: number;
};

export type RankedGameScore = GameScore & { rank: number };

export const quizLeaderboardGame = "quiz";
export const leaderboardGames = [
  "quiz",
  "antonym",
  "synonym",
  "hanja",
  "grammar-meaning",
  "grammar-reverse",
  "grammar-example",
  "grammar-tip",
] as const;
export type LeaderboardGame = (typeof leaderboardGames)[number];
export const quizLeaderboardLimit = 10;

export function isLeaderboardGame(value: string): value is LeaderboardGame {
  return (leaderboardGames as readonly string[]).includes(value);
}

export function rankGameScores(entries: readonly GameScore[]): RankedGameScore[] {
  return [...entries]
    .sort((left, right) => right.score - left.score || left.at - right.at)
    .map((entry, index) => ({ ...entry, rank: index + 1 }));
}

export function betterGameScore(current: GameScore | undefined, incoming: GameScore) {
  if (!current || incoming.score > current.score) return incoming;
  return current;
}

export function mergeOwnScore(entries: readonly GameScore[], own?: GameScore) {
  if (!own) return [...entries];
  const current = entries.find((entry) => entry.uid === own.uid);
  const next = betterGameScore(current, own);
  if (current) return entries.map((entry) => (entry.uid === own.uid ? next : entry));
  return [...entries, next];
}

export function boardWithOwnScore(
  entries: readonly GameScore[],
  own: GameScore | undefined,
  viewerUid: string,
  limit = quizLeaderboardLimit,
) {
  return visibleLeaderboard(rankGameScores(mergeOwnScore(entries, own)), viewerUid, limit);
}

export function visibleLeaderboard(
  ranked: readonly RankedGameScore[],
  uid: string,
  limit = quizLeaderboardLimit,
) {
  const top = ranked.slice(0, limit);
  const mine = ranked.find((entry) => entry.uid === uid);
  if (mine && mine.rank > limit) return [...top, mine];
  return top;
}

export function scoresFromBoard(value: unknown): GameScore[] {
  if (!value || typeof value !== "object") return [];
  return Object.entries(value as Record<string, unknown>).flatMap(([uid, raw]) => {
    if (!raw || typeof raw !== "object") return [];
    const row = raw as Partial<GameScore>;
    if (typeof row.score !== "number" || typeof row.at !== "number") return [];
    return [{
      uid: typeof row.uid === "string" ? row.uid : uid,
      name: typeof row.name === "string" && row.name ? row.name : "Tài khoản",
      photoURL: typeof row.photoURL === "string" ? row.photoURL : "",
      score: row.score,
      at: row.at,
    }];
  });
}

export function rankMedal(rank: number) {
  if (rank === 1) return { glyph: "🥇", label: "Huy chương vàng" };
  if (rank === 2) return { glyph: "🥈", label: "Huy chương bạc" };
  if (rank === 3) return { glyph: "🥉", label: "Huy chương đồng" };
}
