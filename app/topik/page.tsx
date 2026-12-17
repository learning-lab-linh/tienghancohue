"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, BookOpen, ChartNoAxesCombined, Target } from "lucide-react";
import { BrandFooter, CatalogExamGrid } from "../catalog-shell";
import { exams } from "../exam-registry";
import { flowHref } from "../exam-route";

type Level = "TOPIK I" | "TOPIK II";
type ExamSource = "public" | "practice";

export default function TopikLibraryPage() {
  const [level, setLevel] = useState<Level>("TOPIK II");
  const [source, setSource] = useState<ExamSource>("public");
  const [focusedLevel, setFocusedLevel] = useState(false);
  useEffect(() => {
    const requestedLevel = new URLSearchParams(window.location.search).get("level");
    if (requestedLevel === "TOPIK I" || requestedLevel === "TOPIK II") {
      setLevel(requestedLevel);
      setFocusedLevel(true);
    }
  }, []);
  const hasSection = (exam: (typeof exams)[number], section: "topik-i-reading" | "topik-ii-reading") => !("sections" in exam) || (exam.sections as readonly string[]).includes(section);
  const levelCounts = {
    "TOPIK I": exams.filter((exam) => hasSection(exam, "topik-i-reading")).length * 2,
    "TOPIK II": exams.filter((exam) => hasSection(exam, "topik-ii-reading")).length * 2,
  };
  const sourceTabs = [
    { key: "public" as const, label: "Đề công khai" },
    { key: "practice" as const, label: "Nguồn ôn thi uy tín" },
  ];
  const visibleExams = exams.filter((exam) => !("source" in exam) ? source === "public" : exam.source === source);

  return (
    <main className="topik-hub-page">
      <header className="topik-hub-nav">
        <Link className="topik-hub-brand" href="/" aria-label="Tiếng Hàn Thu Huế - Trang chủ">
          <Image src="/brand/tienghancohue-logo.jpg" alt="Tiếng Hàn Thu Huế" width={52} height={52} priority />
          <span>TIẾNG HÀN<br /><b>THU HUẾ</b></span>
        </Link>
        <nav aria-label="Điều hướng trang"><a href="#danh-sach">Phương pháp</a><a href="#danh-sach">Lộ trình</a><a href="#danh-sach">Kho học</a><a href="#lien-he">Liên hệ</a></nav>
        <Link className="topik-hub-nav-cta" href="/topik">Thử luyện TOPIK <span>↗</span></Link>
        <details className="topik-hub-mobile-menu"><summary aria-label="Mở menu">☰</summary><div><a href="#danh-sach">Danh sách đề</a><a href="#lien-he">Liên hệ</a><Link href="/">Trang chủ</Link></div></details>
      </header>

      <section className="topik-hub-hero">
        <div className="topik-hub-hero-copy">
          <p className="topik-hub-kicker">HỌC TỪ GỐC · TIẾN BỘ TỪNG NGÀY</p>
          <h1>Chọn đề,<br /><em>bắt đầu luyện.</em></h1>
          <p>Kho đề TOPIK được chia theo kỹ năng và cấp độ, giúp bạn luyện tập đúng trọng tâm, bám sát đề thi thực tế.</p>
          <div className="topik-hub-actions"><a className="topik-hub-primary" href="#danh-sach">Bắt đầu luyện đề <ArrowRight /></a><a className="topik-hub-secondary" href="#danh-sach">Xem hướng dẫn <ArrowDown /></a></div>
        </div>
      </section>

      <section className="topik-hub-benefits" aria-label="Lợi ích luyện đề">
        <span><Target /> Đúng cấu trúc đề thi</span><span><ChartNoAxesCombined /> Đề bám sát thực tế</span><span><BookOpen /> Luyện mỗi lúc, mọi nơi</span>
      </section>

      <section className={`topik-hub-library${focusedLevel ? " is-focused" : ""}`} id="danh-sach">
        {!focusedLevel && <aside className="topik-hub-sidebar">
          <p className="topik-hub-sidebar-kicker">CHỌN CẤP ĐỘ</p>
          <h2>Bắt đầu<br /><em>từ đâu?</em></h2>
          <p className="topik-hub-sidebar-copy">Chọn cấp độ phù hợp với trình độ hiện tại của bạn.</p>
          <div className="topik-hub-level-list" role="tablist" aria-label="Cấp độ TOPIK">
            {(["TOPIK I", "TOPIK II"] as const).map((item) => <button key={item} type="button" role="tab" aria-selected={level === item} className={level === item ? "active" : ""} onClick={() => setLevel(item)}><span>{item === "TOPIK I" ? "Ⅰ" : "Ⅱ"}</span><strong>{item}</strong><small>{item === "TOPIK I" ? "(1급 · 2급)" : "(3급 · 6급)"}</small><b>{levelCounts[item]}</b></button>)}
          </div>
          <div className="topik-hub-help"><BookOpen /><span><b>Chưa biết chọn cấp độ?</b><small>Xem lộ trình học để xuất phát theo đúng trình độ của bạn.</small></span><ArrowRight /></div>
        </aside>}

        <div className="topik-hub-results">
          <div className="topik-hub-results-head"><div><h2>{level}</h2></div><Link href="#danh-sach">Xem tất cả <ArrowRight /></Link></div>
          <div className="flex flex-wrap gap-2 border-b border-[#dce7f5] pb-3" role="tablist" aria-label="Nguồn đề thi">
            {sourceTabs.map((tab) => <button className={`rounded-full border px-4 py-2 text-sm font-bold transition ${source === tab.key ? "border-[#df254b] bg-[#df254b] text-white" : "border-[#cbdced] bg-white text-[#153d70] hover:border-[#df254b]"}`} key={tab.key} type="button" role="tab" aria-selected={source === tab.key} onClick={() => setSource(tab.key)}>{tab.label}</button>)}
          </div>
          <CatalogExamGrid exams={visibleExams} levelFilter={level} singleGrid groupBySource={false} showVisual actionLabel="Làm đề" hrefFor={(examId, selectedLevel, section) => flowHref("start", examId, selectedLevel, section)} />
        </div>
      </section>

      <section className="topik-hub-contact" id="lien-he"><p>SẴN SÀNG BẮT ĐẦU?</p><h2>Luyện đúng cách,<br /><em>tiến bộ mỗi ngày.</em></h2><a href="tel:0774209999">Liên hệ trực tiếp cô Huế · 0774 209 999 <span>↗</span></a></section>
      <BrandFooter />
    </main>
  );
}
