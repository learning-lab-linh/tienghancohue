export const gameModes = ["quiz", "antonym", "hanja", "match", "memory"] as const;

export type GameMode = (typeof gameModes)[number];

export function isGameMode(value: string): value is GameMode {
  return (gameModes as readonly string[]).includes(value);
}

export function gameHref(mode: GameMode) {
  return `/study/games/${mode}`;
}

export const gameMeta: Record<GameMode, { title: string; description: string; subtitle: string }> = {
  quiz: {
    title: "Phản xạ nghĩa",
    subtitle: "Mỗi câu 8 giây",
    description: "Chọn nghĩa tiếng Việt đúng trước khi hết giờ.",
  },
  antonym: {
    title: "Từ trái nghĩa",
    subtitle: "Hàn – Hàn",
    description: "Chọn từ trái nghĩa tiếng Hàn trong 8 giây.",
  },
  hanja: {
    title: "Từ vựng Hán–Hàn",
    subtitle: "Âm Hán–Việt",
    description: "Nhìn từ Hàn và chọn đúng âm Hán–Việt.",
  },
  match: {
    title: "Ghép cặp",
    subtitle: "Nối Hàn – Việt",
    description: "Nối từ tiếng Hàn với nghĩa tiếng Việt.",
  },
  memory: {
    title: "Lật ô trí nhớ",
    subtitle: "Tìm hai mặt cùng từ",
    description: "Lật ô để tìm cặp từ Hàn và nghĩa Việt.",
  },
};
