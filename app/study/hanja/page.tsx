import { getHanjaDictionary } from "@/lib/content/dictionaries";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { CatalogFooter, CatalogHeader } from "../../catalog-shell";
import { studyHanjaLibraryHref, studyHref } from "../../exam-route";
import { HanjaLearning } from "./hanja-learning";

export const metadata = {
  title: "Học từ Hán–Hàn theo họ từ | TOPIK",
  description: "Học âm Hán–Hàn, cách đọc Hán–Việt và các nhóm từ thường gặp trong TOPIK.",
};

export default async function HanjaPage() {
  const verifiedHanjaDictionary = await getHanjaDictionary();
  return (
    <main className="catalog-page analysis-page hanja-page">
      <CatalogHeader
        active="study"
        compact
        subtitle="Nối âm tiết Hàn với cách đọc Hán–Việt để đoán nghĩa"
        title="Học âm Hán–Hàn"
      />
      <section className="catalog-content analysis-studio hanja-content">
        <nav className="hanja-page-links" aria-label="Điều hướng Hán–Hàn">
          <Link className="exam-analysis-back" href={studyHref()}>
            <ArrowLeft aria-hidden="true" /> Danh sách học tập
          </Link>
          <Link className="exam-analysis-back" href={studyHanjaLibraryHref()}>
            Thư viện Hán–Hàn
          </Link>
        </nav>
        <HanjaLearning dictionary={verifiedHanjaDictionary} />
      </section>
      <CatalogFooter title="Hán–Hàn cho TOPIK" description="Hiểu gốc từ để đoán nghĩa nhanh và ghi nhớ lâu hơn." />
    </main>
  );
}

