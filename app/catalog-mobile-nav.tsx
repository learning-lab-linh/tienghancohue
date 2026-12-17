"use client";

import { BarChart3, BookOpenText, Download, FilePenLine, Gamepad2, GraduationCap, HandHeart, Headphones, Languages, Layers3, LibraryBig, ListChecks, Menu, MonitorPlay, X } from "lucide-react";
import Link from "next/link";
import { ShadowingLink } from "@/components/shadowing-link";
import { useEffect, useRef, useState } from "react";
import { catalogNavItems, type CatalogNavKey } from "./catalog-nav";
import { GoalGuideMenu } from "./goal-guide-menu";
import { InstallAppHint } from "./install-app-hint";
import { MemoryTipsMenu } from "./memory-tips-menu";
import { readRememberedScope, rememberedFlashcardCountLabel } from "./study/remembered-terms";

const navIcons = {
  exams: Headphones,
  study: GraduationCap,
  vocabulary: BookOpenText,
  flashcards: Layers3,
} as const;

const drawerNavLabels: Record<CatalogNavKey, string> = {
  exams: "Luyện đề",
  study: "Học tập",
  vocabulary: "Từ vựng",
  flashcards: "Flashcard",
};

const studyNavItems = [
  { label: "Học qua hình ảnh", description: "Quan sát, nói và viết qua 5 bài ngắn", href: "/study/pictures", icon: GraduationCap },
  { label: "Đọc truyện", description: "Truyện Hàn–Việt, lưu từ và tiến độ đọc", href: "/study/stories", icon: BookOpenText },
  { label: "Shadowing", description: "Nghe và nói theo radio tiếng Hàn", href: "/study/shadowing", icon: Headphones },
  { label: "Luyện viết câu 53", description: "Phân tích biểu đồ 200–300 ký tự", href: "/writing", icon: FilePenLine },
  { label: "Ôn thi IBT", description: "Mẫu chính thức · Nghe, Đọc, Viết", href: "/study/ibt", icon: MonitorPlay },
  { label: "Luyện theo dạng", description: "Làm từng nhóm câu", href: "/study/practice", icon: ListChecks },
  { label: "Dạng câu & cách giải", description: "Nhận biết và tránh bẫy", href: "/study/types?level=1&section=reading", icon: Layers3 },
  { label: "Phân tích đề", description: "Chọn đề để xem cấu trúc", href: "/study/analyze", icon: BarChart3 },
  { label: "Từ Hán–Hàn", description: "Học theo họ từ", href: "/study/hanja", icon: Languages },
  { label: "Thư viện Hán–Hàn", description: "Tra hơn 2.000 từ", href: "/study/hanja/library", icon: LibraryBig },
  { label: "Game từ vựng", description: "Phản xạ và ghép nghĩa", href: "/study/games", icon: Gamepad2 },
  { label: "Game ngữ pháp", description: "115 mẫu TOPIK II", href: "/study/grammar-games", icon: Gamepad2 },
  { label: "Học ngữ pháp", description: "Mẫu câu và nghĩa Việt", href: "/statistics?kind=grammar", icon: BookOpenText },
  { label: "Ủng hộ dự án", description: "Giúp TOPIK phát triển", href: "/donate", icon: HandHeart },
  { label: "Tải đề & sách", description: "Học ngoại tuyến miễn phí", href: "/downloads", icon: Download },
] as const;

export function CatalogMobileNav({ active }: { active: CatalogNavKey }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [rememberedCount, setRememberedCount] = useState(0);
  const closeDrawer = () => dialogRef.current?.close();
  const refreshRememberedCount = () => {
    setRememberedCount(readRememberedScope("flashcards-vocabulary", window.localStorage).length);
  };

  useEffect(() => {
    refreshRememberedCount();
  }, []);

  return (
    <>
      <button
        aria-haspopup="dialog"
        aria-label="Mở menu điều hướng"
        className="catalog-mobile-menu-trigger"
        data-tour="menu"
        onClick={() => {
          refreshRememberedCount();
          dialogRef.current?.showModal();
        }}
        type="button"
      >
        <Menu aria-hidden="true" />
      </button>

      <dialog
        aria-label="Điều hướng chính trên điện thoại"
        className="catalog-mobile-drawer"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") event.currentTarget.close();
        }}
        ref={dialogRef}
      >
        <div className="catalog-mobile-drawer-panel">
          <header>
            <div><small>TOPIK</small><strong>Điều hướng</strong></div>
            <form method="dialog">
              <button aria-label="Đóng menu điều hướng" type="submit"><X aria-hidden="true" /></button>
            </form>
          </header>
          <section className="catalog-drawer-primary" aria-labelledby="drawer-primary-title">
            <small id="drawer-primary-title">BẮT ĐẦU</small>
            <nav aria-label="Điều hướng chính">
              {catalogNavItems.map((item) => {
                const Icon = navIcons[item.key];
                return (
                  <Link
                    aria-current={active === item.key ? "page" : undefined}
                    className={active === item.key ? "active" : ""}
                    href={item.href}
                    key={item.key}
                    onClick={closeDrawer}
                  >
                    <Icon aria-hidden="true" />
                    <span >
                      {drawerNavLabels[item.key]}
                      {item.key === "flashcards" ? <small className="text-xs">{rememberedFlashcardCountLabel(rememberedCount)}</small> : null}
                    </span>
                  </Link>
                );
              })}
            </nav>
          </section>
          <section className="catalog-drawer-study" aria-labelledby="drawer-study-title">
            <small id="drawer-study-title">LỘ TRÌNH HỌC</small>
            <nav aria-label="Điều hướng học tập">
              {studyNavItems.slice(0, 5).map((item) => {
                const Icon = item.icon;
                const ItemLink = item.href === "/study/shadowing" ? ShadowingLink : Link;
                return (
                  <ItemLink href={item.href} key={item.href} onClick={closeDrawer}>
                    <Icon aria-hidden="true" />
                    <span><b>{item.label}</b><small>{item.description}</small></span>
                  </ItemLink>
                );
              })}
            </nav>
            <details className="catalog-drawer-more">
              <summary>Khám phá thêm</summary>
              <nav aria-label="Các công cụ học tập khác">
                {studyNavItems.slice(5).map((item) => {
                  const Icon = item.icon;
                  const ItemLink = item.href === "/study/shadowing" ? ShadowingLink : Link;
                  return <ItemLink href={item.href} key={item.href} onClick={closeDrawer}>
                    <Icon aria-hidden="true" />
                    <span><b>{item.label}</b><small>{item.description}</small></span>
                  </ItemLink>;
                })}
              </nav>
            </details>
          </section>
          <section className="catalog-drawer-utilities" aria-label="Tiện ích học tập">
            <small>TIỆN ÍCH</small>
            <div>
              <InstallAppHint onBeforeOpen={closeDrawer} />
              <GoalGuideMenu onBeforeOpen={closeDrawer} showLabel />
              <MemoryTipsMenu onBeforeOpen={closeDrawer} />
            </div>
          </section>
        </div>
      </dialog>
    </>
  );
}
