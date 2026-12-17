function configuredSiteUrl() {
  const fallback = process.env.NODE_ENV === "production"
    ? "https://tienghancohue.vercel.app"
    : "http://localhost:3000";
  const value = process.env.NEXT_PUBLIC_SITE_URL?.trim() || fallback;
  try {
    const url = new URL(value);
    if (!/^https?:$/.test(url.protocol)) return fallback;
    return url.toString().replace(/\/+$/, "");
  } catch {
    return fallback;
  }
}

export const siteUrl = configuredSiteUrl();
export const siteName = "TOPIK";

export const defaultTitle = "Luyện thi TOPIK miễn phí — Đề thi I · II 기출문제, giải thích tiếng Việt";
export const defaultDescription =
  "Luyện đề thi năng lực tiếng Hàn TOPIK I và TOPIK II (듣기 nghe, 읽기 đọc, 쓰기 viết) từ 기출문제 thật các năm 2014–2025. Có giải thích tiếng Việt, shadowing phim Hàn, flashcard và file nghe miễn phí.";

export const defaultKeywords = [
  "luyện thi TOPIK",
  "luyện đề TOPIK miễn phí",
  "đề thi TOPIK",
  "đề thi TOPIK 2025",
  "đề thi TOPIK 2024",
  "TOPIK I",
  "TOPIK II",
  "TOPIK 듣기",
  "TOPIK 읽기",
  "기출문제",
  "한국어능력시험",
  "học tiếng Hàn",
  "luyện nghe TOPIK",
  "luyện đọc TOPIK",
  "giải đề TOPIK tiếng Việt",
  "shadowing tiếng Hàn",
  "flashcard TOPIK",
];

export const ogImage = {
  url: "/mascots/hero-v2.webp",
  width: 831,
  height: 468,
  alt: "Linh vật TOPIK cổ vũ luyện đề thi năng lực tiếng Hàn",
};

type ChangeFrequency = "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";

export const publicRoutes: { path: string; changeFrequency: ChangeFrequency; priority: number }[] = [
  { path: "/", changeFrequency: "weekly", priority: 1 },
  { path: "/study", changeFrequency: "weekly", priority: 0.9 },
  { path: "/study/shadowing", changeFrequency: "weekly", priority: 0.9 },
  { path: "/study/shadowing?cat=film", changeFrequency: "weekly", priority: 0.8 },
  { path: "/study/shadowing?cat=short", changeFrequency: "weekly", priority: 0.8 },
  { path: "/study/games", changeFrequency: "weekly", priority: 0.8 },
  { path: "/study/games/quiz", changeFrequency: "monthly", priority: 0.6 },
  { path: "/study/games/antonym", changeFrequency: "monthly", priority: 0.6 },
  { path: "/study/games/hanja", changeFrequency: "monthly", priority: 0.6 },
  { path: "/study/games/match", changeFrequency: "monthly", priority: 0.6 },
  { path: "/study/games/memory", changeFrequency: "monthly", priority: 0.6 },
  { path: "/study/grammar-games", changeFrequency: "weekly", priority: 0.8 },
  { path: "/study/grammar-games/atlas", changeFrequency: "monthly", priority: 0.6 },
  { path: "/study/grammar-games/meaning", changeFrequency: "monthly", priority: 0.5 },
  { path: "/study/grammar-games/reverse", changeFrequency: "monthly", priority: 0.5 },
  { path: "/study/grammar-games/example", changeFrequency: "monthly", priority: 0.5 },
  { path: "/study/grammar-games/tip", changeFrequency: "monthly", priority: 0.5 },
  { path: "/study/grammar-games/synonym", changeFrequency: "monthly", priority: 0.5 },
  { path: "/study/grammar-games/match", changeFrequency: "monthly", priority: 0.5 },
  { path: "/study/grammar-games/memory", changeFrequency: "monthly", priority: 0.5 },
  { path: "/study/flashcards", changeFrequency: "weekly", priority: 0.8 },
  { path: "/study/hanja", changeFrequency: "monthly", priority: 0.7 },
  { path: "/study/hanja/library", changeFrequency: "monthly", priority: 0.6 },
  { path: "/study/practice", changeFrequency: "monthly", priority: 0.7 },
  { path: "/study/types", changeFrequency: "monthly", priority: 0.7 },
  { path: "/study/analyze", changeFrequency: "monthly", priority: 0.6 },
  { path: "/writing", changeFrequency: "monthly", priority: 0.7 },
  { path: "/writing/plain-style", changeFrequency: "monthly", priority: 0.5 },
  { path: "/downloads", changeFrequency: "weekly", priority: 0.8 },
  { path: "/library", changeFrequency: "weekly", priority: 0.5 },
  { path: "/donate", changeFrequency: "yearly", priority: 0.3 },
];

export const robotsDisallow = [
  "/admin/",
  "/api/",
  "/start",
  "/result",
  "/review",
  "/reading/",
  "/listening/",
];

export function absoluteUrl(path: string) {
  if (/^https?:\/\//i.test(path)) return path;
  const suffix = path.startsWith("/") ? path : `/${path}`;
  return `${siteUrl}${suffix === "/" ? "/" : suffix}`;
}

export function buildSitemapEntries(films: { id: string }[] = []) {
  const seen = new Set<string>();
  const entries = [
    ...publicRoutes,
    ...films.map((film) => ({
      path: `/study/shadowing?film=${encodeURIComponent(film.id)}`,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ].flatMap((route) => {
    const url = absoluteUrl(route.path);
    if (seen.has(url)) return [];
    seen.add(url);
    return [{
      url,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    }];
  });
  return entries;
}

export function shadowingPageSeo(input: {
  lesson?: { id: string; title: string; filmTitle?: string };
  film?: { id: string; title: string };
  category?: "short" | "film";
} = {}) {
  if (input.lesson) {
    const label = input.lesson.filmTitle && input.lesson.filmTitle !== input.lesson.title
      ? `${input.lesson.filmTitle} · ${input.lesson.title}`
      : input.lesson.title;
    return {
      title: `${label} — Shadowing tiếng Hàn`,
      description: `Luyện nói tiếng Hàn theo video «${label}»: nghe, nhắc lại từng câu và xem bản dịch tiếng Việt.`,
      path: `/study/shadowing?lesson=${encodeURIComponent(input.lesson.id)}`,
    };
  }
  if (input.film) {
    return {
      title: `${input.film.title} — Shadowing tiếng Hàn`,
      description: `Học nói tiếng Hàn qua phim ${input.film.title}. Shadowing từng câu thoại với bản dịch tiếng Việt, luyện phát âm như người bản ngữ.`,
      path: `/study/shadowing?film=${encodeURIComponent(input.film.id)}`,
    };
  }
  if (input.category === "film") {
    return {
      title: "Học tiếng Hàn qua phim — Shadowing",
      description: "Chọn phim Hàn, nghe thoại thật và luyện nói theo từng câu. Có bản dịch tiếng Việt cho người học TOPIK.",
      path: "/study/shadowing?cat=film",
    };
  }
  if (input.category === "short") {
    return {
      title: "Clip ngắn luyện nói tiếng Hàn — Shadowing",
      description: "Radio và đoạn ngắn để luyện nghe–nói tiếng Hàn mỗi ngày, kèm bản dịch tiếng Việt.",
      path: "/study/shadowing?cat=short",
    };
  }
  return {
    title: "Shadowing tiếng Hàn — học nói qua video",
    description: "Nghe, nhắc lại và luyện từng câu tiếng Hàn với bản dịch tiếng Việt. Radio ngắn và phim Hàn cho luyện nói TOPIK.",
    path: "/study/shadowing",
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteName,
    alternateName: ["Luyện thi TOPIK", "TOPIK 기출문제", "TOPIK 기출문제 풀어보기"],
    url: siteUrl,
    inLanguage: ["vi", "ko"],
    description: defaultDescription,
    image: absoluteUrl(ogImage.url),
    publisher: {
      "@type": "Organization",
      name: "TOPIK · Khánh Linh",
      url: siteUrl,
      logo: {
        "@type": "ImageObject",
        url: absoluteUrl("/brand/logo.png"),
      },
    },
  };
}
