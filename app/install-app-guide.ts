export const installGuideStorageKey = "topik-install-guide-seen";
export const installGuideSeenValue = "seen";
export const installGuideSeenEvent = "topik-install-guide-seen";

export function shouldAutoShowInstallGuide(options: {
  stored: string | null;
  standalone: boolean;
  production: boolean;
}) {
  if (!options.production || options.standalone) return false;
  return options.stored !== installGuideSeenValue;
}

export function markInstallGuideSeen(storage: Pick<Storage, "getItem" | "setItem"> = localStorage) {
  storage.setItem(installGuideStorageKey, installGuideSeenValue);
}

export const installGuideSections = [
  {
    key: "ios",
    platform: "iPhone / iPad",
    browser: "Mở bằng Safari",
    image: "/install-guides/ios.webp",
    imageAlt: "Minh họa nút Chia sẻ và Thêm vào Màn hình chính trên iPhone",
    steps: [
      "Nhấn nút Chia sẻ ở thanh công cụ.",
      "Chọn Thêm vào Màn hình chính.",
      "Nhấn Thêm để hoàn tất.",
    ],
  },
  {
    key: "android",
    platform: "Android",
    browser: "Mở bằng Chrome",
    image: "/install-guides/android.webp",
    imageAlt: "Minh họa menu cài đặt ứng dụng trên điện thoại Android",
    steps: [
      "Nhấn menu ba chấm ở góc trên.",
      "Chọn Cài đặt ứng dụng hoặc Thêm vào màn hình chính.",
      "Nhấn Cài đặt để xác nhận.",
    ],
  },
  {
    key: "desktop",
    platform: "Máy tính",
    browser: "Chrome hoặc Edge",
    image: "/install-guides/desktop.webp",
    imageAlt: "Minh họa biểu tượng cài đặt ứng dụng trên trình duyệt máy tính",
    steps: [
      "Nhấn biểu tượng cài đặt ở bên phải thanh địa chỉ.",
      "Chọn Cài đặt để mở TOPIK như một ứng dụng riêng.",
    ],
  },
] as const;

export type InstallPlatform = (typeof installGuideSections)[number]["key"];

type NavigatorDetails = {
  userAgent: string;
  platform: string;
  maxTouchPoints: number;
};

export function detectInstallPlatform(details: NavigatorDetails): InstallPlatform {
  if (/Android/i.test(details.userAgent)) return "android";
  if (/iPhone|iPad|iPod/i.test(details.userAgent)) return "ios";
  if (details.platform === "MacIntel" && details.maxTouchPoints > 1) return "ios";
  return "desktop";
}
