export type MascotAsset = {
  src: `/mascots/${string}.${"webp" | "png"}`;
  alt: string;
  width: number;
  height: number;
};

export const mascotAssets = {
  listeningHero: {
    src: "/mascots/listening.webp",
    alt: "Linh vật TOPIK đeo tai nghe, tập trung luyện nghe",
    width: 1254,
    height: 1254,
  },
  speakingHero: {
    src: "/mascots/speaking.webp",
    alt: "Linh vật TOPIK cầm micro, cổ vũ luyện nói theo",
    width: 1254,
    height: 1254,
  },
  roadmapHero: {
    src: "/mascots/studying.webp",
    alt: "Linh vật TOPIK hướng dẫn lộ trình học trên bản đồ",
    width: 1254,
    height: 1254,
  },
  logo: {
    src: "/mascots/logo.webp",
    alt: "TOPIK cùng linh vật",
    width: 334,
    height: 123,
  },
  hero: {
    src: "/mascots/hero-v2.webp",
    alt: "Linh vật TOPIK cổ vũ người học",
    width: 831,
    height: 468,
  },
  quote: {
    src: "/mascots/quote.webp",
    alt: "Thông điệp cổ vũ từ linh vật TOPIK",
    width: 383,
    height: 155,
  },
  studying: {
    src: "/mascots/studying.webp",
    alt: "Linh vật TOPIK đang học",
    width: 208,
    height: 234,
  },
  thinking: {
    src: "/mascots/thinking.webp",
    alt: "Linh vật TOPIK đang suy nghĩ",
    width: 204,
    height: 230,
  },
  vocabularyHero: {
    src: "/mascots/vocabulary-hero.png",
    alt: "Linh vật TOPIK khám phá từ vựng mới",
    width: 1214,
    height: 1295,
  },
  gameHero: {
    src: "/mascots/game-hero.png",
    alt: "Linh vật TOPIK hào hứng chơi game từ vựng",
    width: 1208,
    height: 1302,
  },
  flashcardHero: {
    src: "/mascots/flashcard-hero.png",
    alt: "Linh vật TOPIK học từ vựng bằng flashcard",
    width: 1199,
    height: 1312,
  },
  loginHero: {
    src: "/mascots/login-hero.png",
    alt: "Linh vật TOPIK chào đón người học đăng nhập",
    width: 1199,
    height: 1312,
  },
  supportHero: {
    src: "/mascots/support-hero.png",
    alt: "Linh vật TOPIK hỗ trợ và tiếp nhận báo lỗi",
    width: 1254,
    height: 1254,
  },
  gameCelebration: {
    src: "/mascots/game-celebration.png",
    alt: "Linh vật TOPIK nâng cúp chúc mừng",
    width: 1214,
    height: 1295,
  },
  gamePersonalBest: {
    src: "/mascots/game-personal-best.png",
    alt: "Linh vật TOPIK chúc mừng chuỗi điểm xuất sắc",
    width: 1214,
    height: 1295,
  },
  gameEncouragement: {
    src: "/mascots/game-encouragement.png",
    alt: "Linh vật TOPIK động viên thử lại",
    width: 1254,
    height: 1254,
  },
  gameTimeout: {
    src: "/mascots/game-timeout.png",
    alt: "Linh vật TOPIK nhắc đã hết giờ",
    width: 1254,
    height: 1254,
  },
  grammarHero: {
    src: "/mascots/grammar-hero.png",
    alt: "Linh vật TOPIK kết nối các cấu trúc ngữ pháp",
    width: 1402,
    height: 1122,
  },
  donateHero: {
    src: "/mascots/donate-hero.png",
    alt: "Linh vật TOPIK cảm ơn người ủng hộ",
    width: 1280,
    height: 1280,
  },
  complete: {
    src: "/mascots/complete.webp",
    alt: "Linh vật TOPIK chúc mừng hoàn thành bài thi",
    width: 197,
    height: 233,
  },
  loading: {
    src: "/mascots/loading.webp",
    alt: "Linh vật TOPIK đang chờ",
    width: 124,
    height: 112,
  },
} satisfies Record<string, MascotAsset>;

export function getCatalogHeroAsset(active: "exams" | "study" | "vocabulary" | "flashcards") {
  if (active === "exams") return mascotAssets.hero;
  return active === "study" || active === "flashcards" ? mascotAssets.studying : mascotAssets.thinking;
}
