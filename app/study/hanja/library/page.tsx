import { getHanjaDictionary } from "@/lib/content/dictionaries";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { CatalogFooter, CatalogHeader } from "../../../catalog-shell";
import { studyHanjaHref } from "../../../exam-route";

import { HanjaDictionaryBrowse } from "../hanja-dictionary-browse";

export const metadata = {
  title: "Thư viện Hán–Hàn | TOPIK",
  description: "Tra cứu hơn 2.000 từ Hán–Hàn đã xác minh theo tiếng Hàn hoặc âm Hán–Việt.",
};

export default async function HanjaLibraryPage() {
  const verifiedHanjaDictionary = await getHanjaDictionary();
  return (
    <main className="catalog-page analysis-page hanja-page">
      <CatalogHeader
        active="study"
        compact
        subtitle="Tìm theo tiếng Hàn hoặc âm Hán–Việt"
        title="Thư viện Hán–Hàn"
      />
      <section className="catalog-content analysis-studio hanja-content">
        <Link className="exam-analysis-back" href={studyHanjaHref()}>
          <ArrowLeft aria-hidden="true" /> Học theo họ từ
        </Link>
        <header className="analysis-intro" aria-labelledby="hanja-library-title">
          <div>
            <p className="exam-analysis-kicker">THƯ VIỆN HÁN–HÀN</p>
            <h2 id="hanja-library-title">Thư viện Hán–Hàn</h2>
            <p>Toàn bộ từ đã xác minh trong sách Hán–Hàn, tách khỏi bài học họ từ để bạn tra cứu nhanh khi cần.</p>
            <ul>
              <li>
                <b>{verifiedHanjaDictionary.length.toLocaleString("vi-VN")}</b>
                <span>từ đã xác minh</span>
              </li>
            </ul>
          </div>
          <div className="analysis-seal" aria-hidden="true">
            <small>漢字</small>
            <strong>한</strong>
            <i>HANJA</i>
          </div>
        </header>
        <HanjaDictionaryBrowse dictionary={verifiedHanjaDictionary} />
      </section>
      <CatalogFooter title="Thư viện Hán–Hàn" description="Tra gốc từ để đoán nghĩa nhanh hơn trong bài đọc TOPIK." />
    </main>
  );
}
