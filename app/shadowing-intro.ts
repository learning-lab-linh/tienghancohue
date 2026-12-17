export const shadowingIntroStorageKey = "topik-shadowing-intro-seen";
export const shadowingIntroSeenValue = "seen";
export const shadowingIntroSeenEvent = "topik-shadowing-intro-seen";
export const shadowingIntroHref = "/study/shadowing";

export const shadowingIntroCopy = {
  eyebrow: "MỚI RA MẮT",
  title: "Shadowing phim Hàn",
  description:
    "Mình vừa thêm chức năng luyện nghe và nói theo thoại phim. Nghe từng câu, xem nghĩa tiếng Việt, rồi thử nói theo nhịp nhân vật.",
  tryLabel: "Xem thử",
  laterLabel: "Để sau",
  closeLabel: "Đóng giới thiệu Shadowing",
} as const;

export const shadowingIntroHighlights = [
  { title: "Nghe thoại thật", text: "Phim và radio tiếng Hàn, bắt nhịp như người bản ngữ." },
  { title: "Xem nghĩa Việt", text: "Từng câu có bản dịch để hiểu ngay khi nghe." },
  { title: "Nói theo từng câu", text: "Lặp lại, chỉnh tốc độ, luyện đến khi thấy tự nhiên." },
] as const;

export const shadowingIntroPosters = [
  { src: "/shadowing/teach-you-a-lesson-poster.jpg", alt: "Bài Học Đáng Đời" },
  { src: "/shadowing/handsome-guys-poster.jpg", alt: "Đẹp Trai Thấy Sai Sai" },
  { src: "/shadowing/hijack-1971-poster.jpg", alt: "Hijack 1971" },
  { src: "/shadowing/exhuma-poster.jpg", alt: "Exhuma" },
  { src: "/shadowing/our-sticky-love-poster.jpg", alt: "Kẹo Ngọt Tình Yêu" },
  { src: "/shadowing/love-reset-poster.jpg", alt: "Yêu Lại Vợ Ngầu" },
  { src: "/shadowing/mercy-for-none-poster.jpg", alt: "Không Dung Thứ" },
] as const;

export function shouldAutoShowShadowingIntro(options: {
  stored: string | null;
  pathname: string;
}) {
  return options.pathname === "/" && options.stored !== shadowingIntroSeenValue;
}

export function shouldHoldHomePromptsForShadowingIntro(stored: string | null, pathname: string) {
  return shouldAutoShowShadowingIntro({ stored, pathname });
}

export function markShadowingIntroSeen(storage: Pick<Storage, "getItem" | "setItem"> = localStorage) {
  storage.setItem(shadowingIntroStorageKey, shadowingIntroSeenValue);
}
