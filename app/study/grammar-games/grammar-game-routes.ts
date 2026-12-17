export const grammarGameModes = ["meaning", "reverse", "example", "tip", "synonym", "match", "memory"] as const;

export type GrammarGameMode = (typeof grammarGameModes)[number];

export function isGrammarGameMode(value: string): value is GrammarGameMode {
  return (grammarGameModes as readonly string[]).includes(value);
}

export const grammarGamesAtlasHref = "/study/grammar-games/atlas";

export function grammarGameHref(mode: GrammarGameMode) {
  return `/study/grammar-games/${mode}`;
}

export const grammarGameMeta: Record<GrammarGameMode, { title: string; description: string; subtitle: string }> = {
  meaning: {
    title: "Phản xạ nghĩa",
    subtitle: "Mỗi câu 8 giây",
    description: "Nhìn mẫu ngữ pháp và chọn đúng nghĩa tiếng Việt trước khi hết giờ.",
  },
  reverse: {
    title: "Phản xạ mẫu",
    subtitle: "Nghĩa → mẫu",
    description: "Đọc nghĩa tiếng Việt và chọn đúng mẫu ngữ pháp tiếng Hàn.",
  },
  example: {
    title: "Nhận mẫu qua ví dụ",
    subtitle: "Câu → mẫu",
    description: "Đọc câu ví dụ và chọn mẫu ngữ pháp phù hợp nhất.",
  },
  tip: {
    title: "Mẹo nhớ",
    subtitle: "Mẫu → mẹo",
    description: "Nhìn mẫu ngữ pháp và chọn đúng mẹo nhớ tương ứng.",
  },
  synonym: {
    title: "Mẫu đồng nghĩa",
    subtitle: "TOPIK II · 8 giây",
    description: "Chọn mẫu ngữ pháp đồng nghĩa với mẫu đang hiện.",
  },
  match: {
    title: "Ghép cặp",
    subtitle: "Mẫu – nghĩa",
    description: "Nối mẫu ngữ pháp tiếng Hàn với nghĩa tiếng Việt.",
  },
  memory: {
    title: "Lật ô trí nhớ",
    subtitle: "Tìm hai mặt cùng mẫu",
    description: "Lật ô để tìm cặp mẫu ngữ pháp và nghĩa Việt.",
  },
};
