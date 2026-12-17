/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { ArrowRight, BarChart3, BookOpenText, GraduationCap } from "lucide-react";
import { getCatalogHeaderHeroClass, getCatalogMode, modeNavItems, type CatalogNavKey, type CatalogMode } from "./catalog-nav";
import { exams as defaultExams } from "./exam-registry";
import { examHasSection } from "@/lib/content/entities-model";
import { getCatalogHeroAsset, mascotAssets, type MascotAsset } from "./mascot-assets";

export const catalogTests = [
  { level: "TOPIK I", section: "듣기", audio: true },
  { level: "TOPIK I", section: "읽기" },
  { level: "TOPIK II", section: "듣기", audio: true },
  { level: "TOPIK II", section: "읽기" },
] as const;

const modeIcons = {
  exam: GraduationCap,
  learn: BookOpenText,
} as const;

export function CatalogModeSwitcher({ active }: { active: CatalogMode }) {
  return (
    <nav className="catalog-mode-switcher" aria-label="Chọn không gian học">
      {modeNavItems.map((item) => {
        const Icon = modeIcons[item.key];
        return (
          <Link
            aria-current={active === item.key ? "page" : undefined}
            className={active === item.key ? "active" : ""}
            href={item.href}
            key={item.key}
          >
            <Icon aria-hidden="true" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function CatalogHeader({
  active,
  title,
  subtitle,
  compact = false,
  heroAsset: customHeroAsset,
}: {
  active: CatalogNavKey;
  title: string;
  subtitle: string;
  compact?: boolean;
  heroAsset?: MascotAsset;
}) {
  const heroAsset = customHeroAsset ?? getCatalogHeroAsset(active);

  return (
    <header className="catalog-header">
      <div className="catalog-header-top">
        <Link className="catalog-brand-block" data-tour="home" href="/" aria-label="Trang chủ TOPIK">
          <img
            className="catalog-logo-image"
            src={mascotAssets.logo.src}
            alt={mascotAssets.logo.alt}
            width={mascotAssets.logo.width}
            height={mascotAssets.logo.height}
          />
        </Link>
        <CatalogModeSwitcher active={getCatalogMode(active)} />
        <div className="catalog-header-actions">
        </div>
      </div>
      <div className={getCatalogHeaderHeroClass(active, compact)}>
        <div className={active === "exams" ? "sr-only" : "catalog-header-title"}>
          <span>TOPIK</span>
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </div>
        <img
          className={active === "exams" ? "catalog-hero-art" : "catalog-hero-mascot"}
          src={heroAsset.src}
          alt={heroAsset.alt}
          width={heroAsset.width}
          height={heroAsset.height}
        />
      </div>
    </header>
  );
}

const footerNav = [
  {
    title: "Học tập",
    links: [
      { href: "/", label: "Luyện đề" },
    ],
  },
  {
    title: "Kho dữ liệu",
    links: [
      { href: "/statistics?kind=vocabulary", label: "Từ vựng" },
      { href: "/statistics?kind=grammar", label: "Ngữ pháp" },
      { href: "/study/flashcards", label: "Flashcard" },
      { href: "/downloads", label: "Tải đề & sách" },
    ],
  },
  {
    title: "Hỗ trợ",
    links: [
      { href: "/study/analyze", label: "Phân tích đề" },
      { href: "/study/hanja", label: "Từ Hán–Hàn" },
      { href: "/study/hanja/library", label: "Thư viện Hán–Hàn" },
      { href: "/donate", label: "Ủng hộ dự án" },
    ],
  },
] as const;

export function CatalogFooter({
  title = "Luyện thi TOPIK — 한국어능력시험 기출문제",
  description = "Làm đề nghe, đọc, viết như thi thật. Có giải thích tiếng Việt.",
}: {
  title?: string;
  description?: string;
}) {
  return (
    <footer className="catalog-footer">
      <div className="catalog-footer-inner">
        <div className="catalog-footer-brand">
          <Link href="/" aria-label="Trang chủ TOPIK">
            <small>한국어능력시험</small>
            <strong>TOPIK</strong>
          </Link>
          <b>{title}</b>
          <p>{description}</p>
        </div>
        <nav className="catalog-footer-nav" aria-label="Liên kết chân trang">
          {footerNav.map((group) => (
            <div key={group.title}>
              <p>{group.title}</p>
              {group.links.map((link) => {
                return <Link className="catalog-footer-link" href={link.href} key={link.href}>
                  <span>{link.label}</span>
                  <b aria-hidden="true">→</b>
                </Link>;
              })}
            </div>
          ))}
        </nav>
        <div className="catalog-footer-stamp" aria-hidden="true">
          <small>수험</small>
          <strong>표</strong>
          <i>NIIED</i>
        </div>
      </div>
      <div className="catalog-footer-bar">
        <div className="catalog-footer-bar-inner">
          <img
            className="catalog-footer-niied"
            src="/exams/102/shared/logo_pop_footer.png"
            alt="교육부 국립국제교육원"
            width="111"
            height="30"
          />
          <p>Tài liệu luyện tập. Không thay thế kỳ thi chính thức.</p>
          <div className="catalog-signature">
            <span>
              <small>Developed by</small>
              <b>Khánh Linh</b>
            </span>
            <a
              href="https://khanh-linh.vercel.app/"
              aria-label="Truy cập website của Khánh Linh"
            >
              <img
                src="/brand/khanh-linh-logo.png"
                alt="Khánh Linh"
                width="48"
                height="48"
              />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

export function BrandFooter({ id }: { id?: string } = {}) {
  return (
    <footer id={id} className="mt-12 border-t border-[#dce7f5] bg-[#153d70] text-white">
      <div className="mx-auto grid w-[min(1180px,calc(100%-32px))] grid-cols-2 gap-8 py-10 md:grid-cols-[1.3fr_1fr_1fr_1fr] md:gap-10">
        <div className="col-span-2 md:col-span-1">
          <Link className="inline-flex items-center gap-3 no-underline" href="/" aria-label="Trang chủ Tiếng Hàn Thu Huế">
            <img className="h-12 w-12 rounded-full object-cover" src="/brand/tienghancohue-logo.jpg" alt="Tiếng Hàn Thu Huế" />
            <span className="text-sm font-black leading-tight tracking-[.12em]">TIẾNG HÀN<br /><b className="text-[#ff9aae]">THU HUẾ</b></span>
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-6 text-[#dbe8fb]">Luyện thi TOPIK rõ ràng, thực tế và vừa sức cùng Tiếng Hàn Thu Huế.</p>
          <a className="mt-5 inline-flex rounded-full bg-[#e33b58] px-4 py-2.5 text-sm font-black text-white no-underline" href="tel:0774209999">Liên hệ trực tiếp cô Huế · 0774 209 999</a>
        </div>
        <div><p className="mb-3 text-xs font-black uppercase tracking-[.16em] text-[#ffb0bd]">Luyện thi</p><div className="grid gap-2 text-sm"><Link className="text-white no-underline hover:text-[#ffb0bd]" href="/topik">Danh sách đề</Link><Link className="text-white no-underline hover:text-[#ffb0bd]" href="/topik/levels">Chọn cấp độ</Link></div></div>
        <div><p className="mb-3 text-xs font-black uppercase tracking-[.16em] text-[#ffb0bd]">Hỗ trợ</p><div className="grid gap-2 text-sm"><a className="text-white no-underline hover:text-[#ffb0bd]" href="tel:0774209999">Liên hệ trực tiếp cô Huế</a><Link className="text-white no-underline hover:text-[#ffb0bd]" href="/">Trang chủ</Link></div></div>
      </div>
      <div className="border-t border-white/15"><div className="mx-auto flex w-[min(1180px,calc(100%-32px))] flex-col gap-2 py-4 text-xs text-[#c9d9ee] md:flex-row md:items-center md:justify-between"><span>© 2026 Tiếng Hàn Thu Huế</span><span>Tài liệu luyện tập, không thay thế kỳ thi chính thức.</span></div></div>
    </footer>
  );
}

export function CatalogExamGrid({
  exams = defaultExams,
  actionLabel,
  hrefFor,
  onSelect,
  levelFilter,
  singleGrid = false,
  showVisual = false,
  groupBySource = true,
}: {
  exams?: readonly { id: string; year: number; label?: string; source?: "public" | "practice"; sections?: readonly string[] }[];
  actionLabel: string;
  hrefFor?: (examId: string, level: string, section: string) => string;
  onSelect?: (examId: string, level: string, section: string) => void;
  levelFilter?: "TOPIK I" | "TOPIK II";
  singleGrid?: boolean;
  showVisual?: boolean;
  groupBySource?: boolean;
}) {
  const examLabel = (exam: { year: number; label?: string }) => exam.label ?? `${exam.year}년도 TOPIK`;
  const renderCards = (items: typeof exams) => items.flatMap((exam) =>
    catalogTests
      .filter(test => !levelFilter || test.level === levelFilter)
      .filter(test => examHasSection(exam, test.level, test.section))
      .map((test) => (
        <article className={showVisual ? "grid min-w-0 grid-rows-[auto_auto_auto_auto] overflow-hidden rounded-[14px] border border-[#d9e7f8] bg-gradient-to-br from-white via-[#fffaff] to-[#fff0f6] p-[10px] shadow-[0_6px_14px_rgb(56_94_146_/_8%)] md:flex-[1_1_420px]" : "test-card"} key={`${exam.id}-${test.level}-${test.section}`}>
          {showVisual ? (
            <>
              <div className="relative min-h-[100px] overflow-hidden md:min-h-[185px]">
                <div className="relative z-10 min-w-0 pt-1 md:pt-0 pl-4"><p className="m-0 text-[6px] mt-2 text-[#667c9a] md:text-[13px]">{examLabel(exam)}</p><span className="mt-1 block text-[18px] font-black tracking-[-.04em] text-[#153d70] md:mt-2.5 md:text-[42px]">{exam.label ?? `제${exam.id}회`}</span><h2 className="mt-1 text-[8px] font-medium text-[#5d6f89] md:mt-2 md:text-[24px]">한국어능력시험</h2></div>
                <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-[9px] bg-gradient-to-br from-[#fff0f6] to-[#edf5ff] md:rounded-[18px]" aria-hidden="true"><img className="block h-full w-full object-cover object-[70%_58%] opacity-35 mix-blend-multiply" src="/brand/topik-hero.png" alt="" /></div>
              </div>
              <div className="mt-2 grid grid-cols-[minmax(0,1fr)_1px_minmax(0,1fr)] items-center gap-1 rounded-[10px] border border-[#e2ebf7] bg-white/85 px-1.5 py-1.5 md:mt-5 md:gap-6 md:rounded-[18px] md:px-6 md:py-[18px]"><span className="grid min-w-0 grid-cols-[14px_minmax(0,1fr)] items-center gap-1 text-[#153d70] md:grid-cols-[35px_auto] md:gap-2.5"><BookOpenText className="row-span-2 h-[13px] w-[13px] text-[#5488d7] md:h-8 md:w-8" /><small className="text-[6px] text-[#70839e] md:text-xs">유형</small><b className="text-[8px] md:text-[21px]">{test.level}</b></span><i className="h-7 w-px bg-[#dce6f3] md:h-[54px]" /><span className="grid min-w-0 grid-cols-[14px_minmax(0,1fr)] items-center gap-1 text-[#153d70] md:grid-cols-[35px_auto] md:gap-2.5"><BarChart3 className="row-span-2 h-[13px] w-[13px] text-[#5488d7] md:h-8 md:w-8" /><small className="text-[6px] text-[#70839e] md:text-xs">영역</small><b className="text-[8px] md:text-[21px]">{test.section}</b></span></div>
              <footer className="mt-2 flex items-center justify-between gap-1 md:mt-[22px] md:gap-4"><small className="text-[6px] text-[#526783] md:text-[13px]">{"audio" in test && test.audio ? "응시지원 · 음성지원" : "응시지원"}</small>{hrefFor ? <a className="inline-flex min-h-[29px] items-center gap-1 rounded-full bg-[#df254b] px-2 text-[8px] font-black text-white no-underline md:min-h-[54px] md:gap-3 md:px-7 md:text-lg" href={hrefFor(exam.id, test.level, test.section)}>{actionLabel} <ArrowRight className="h-3 w-3 md:h-6 md:w-6" aria-hidden="true" /></a> : <button className="inline-flex min-h-[29px] items-center gap-1 rounded-full bg-[#df254b] px-2 text-[8px] font-black text-white md:min-h-[54px] md:gap-3 md:px-7 md:text-lg" type="button" onClick={() => onSelect?.(exam.id, test.level, test.section)}>{actionLabel} <ArrowRight className="h-3 w-3 md:h-6 md:w-6" aria-hidden="true" /></button>}</footer>
            </>
          ) : (
            <><div><p>{examLabel(exam)}</p><span>{exam.label ?? `제${exam.id}회`}</span><h2 className="font-bold">한국어능력시험</h2><div className="test-tags"><i>{test.level}</i><i>B</i><i>{test.section}</i></div></div><footer className="test-card-footer"><small>{"audio" in test && test.audio ? "음성지원" : ""}</small>{hrefFor ? <a href={hrefFor(exam.id, test.level, test.section)}>{actionLabel} <b aria-hidden="true">→</b></a> : <button type="button" onClick={() => onSelect?.(exam.id, test.level, test.section)}>{actionLabel} <b aria-hidden="true">→</b></button>}</footer></>
          )}
        </article>
      )),
  );

  if (singleGrid) {
    if (!groupBySource) {
      return <section className="catalog-exam-group catalog-exam-group-single"><div className={showVisual ? "grid grid-cols-2 gap-2 md:flex md:flex-wrap md:gap-4" : "test-grid"}>{renderCards(exams)}</div></section>;
    }
    const sourceGroups = [
      { key: "public" as const, label: "Đề công khai" },
      { key: "practice" as const, label: "Đề từ nguồn ôn thi uy tín" },
    ];
    return <>{sourceGroups.map((group) => {
      const items = exams.filter((exam) => (exam.source ?? "public") === group.key);
      if (!items.length) return null;
      return <section className="catalog-exam-group catalog-exam-group-single" key={group.key}><p className="catalog-label">{group.label}</p><div className={showVisual ? "grid grid-cols-2 gap-2 md:flex md:flex-wrap md:gap-4" : "test-grid"}>{renderCards(items)}</div></section>;
    })}</>;
  }

  return (
    <>
      {[...new Set(exams.map((exam) => exam.label ?? exam.year))].map((group) => (
        <section className="catalog-exam-group" key={group}>
          <p className="catalog-label">{typeof group === "string" ? group : `${group}년도 TOPIK`}</p>
          <div className="test-grid">{renderCards(exams.filter((exam) => (exam.label ?? exam.year) === group))}</div>
        </section>
      ))}
    </>
  );
}
