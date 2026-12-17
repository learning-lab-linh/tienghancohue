import { getVocabularyLookup } from "@/lib/content/dictionaries";
import Link from "next/link";
import Image from "next/image";
import { Sparkles } from "lucide-react";
import { CatalogFooter, CatalogHeader } from "../catalog-shell";
import { mascotAssets } from "../mascot-assets";
import { loadExamTextRecords } from "./statistics-data";
import { getStatisticsPresentation } from "./statistics-presentation";
import { keepVocabularyWithMeanings } from "./vocabulary-meanings";
import {
  buildGrammarStatistics,
  buildVocabularyStatistics,
  paginateStatistics,
  type StatisticItem,
} from "./statistics";

export const metadata = {
  title: "Thống kê từ vựng & ngữ pháp TOPIK",
  description: "Tra cứu tần suất từ vựng và mẫu ngữ pháp trong các đề thi TOPIK.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function examLink(reference: StatisticItem["references"][number]) {
  const route = reference.section === "reading" ? "reading" : "listening";
  const level = reference.level === "TOPIK I" ? "1" : "2";
  return `/${route}/${reference.examId}?level=${level}`;
}

function EmptyResults() {
  return (
    <div className="statistics-empty" role="status">
      <Image
        src={mascotAssets.thinking.src}
        alt={mascotAssets.thinking.alt}
        width={mascotAssets.thinking.width}
        height={mascotAssets.thinking.height}
      />
      <div>
        <strong>Chưa tìm thấy kết quả</strong>
        <span>Kho dữ liệu hiện chưa có nội dung phù hợp.</span>
      </div>
    </div>
  );
}

function ResultReferences({ item }: { item: StatisticItem }) {
  return (
    <div className="statistics-references">
      {item.references.slice(0, 3).map((reference) => (
        <Link
          href={examLink(reference)}
          key={`${reference.examId}-${reference.level}-${reference.section}-${reference.questionNumber}`}
        >
          Đề {reference.examId} · câu {reference.questionNumber}
        </Link>
      ))}
      {item.references.length > 3 && <span>+{item.references.length - 3} vị trí</span>}
    </div>
  );
}

function VocabularyTable({ items, rankStart }: { items: StatisticItem[]; rankStart: number }) {
  if (!items.length) {
    return <EmptyResults />;
  }

  return (
    <div className="statistics-table-wrap">
      <table className="statistics-table">
        <thead>
          <tr>
            <th>Từ vựng</th>
            <th>Ý nghĩa</th>
            <th>Số lần</th>
            <th>Số đề</th>
            <th>Xuất hiện tại</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, index) => (
            <tr key={item.term}>
              <td><span className="statistics-rank">{String(rankStart + index).padStart(2, "0")}</span><strong lang="ko">{item.term}</strong></td>
              <td>{item.meaning ?? "—"}</td>
              <td><b>{item.count}</b> lần</td>
              <td>{item.examCount} đề</td>
              <td><ResultReferences item={item} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function GrammarCards({ items, rankStart }: { items: StatisticItem[]; rankStart: number }) {
  if (!items.length) return <EmptyResults />;

  return (
    <div className="grammar-card-grid">
      {items.map((item, index) => (
        <article className="grammar-card" key={item.term}>
          <header>
            <span>{String(rankStart + index).padStart(2, "0")}</span>
            <div>
              <h3 lang="ko">{item.term}</h3>
              <p>{item.meaning ?? "Chưa có diễn giải tiếng Việt"}</p>
            </div>
          </header>
          <dl>
            <div><dt>{item.count}</dt><dd>lần xuất hiện</dd></div>
            <div><dt>{item.examCount}</dt><dd>kỳ thi</dd></div>
          </dl>
          <footer>
            <small>CÂU ĐỀ THAM KHẢO</small>
            <ResultReferences item={item} />
          </footer>
        </article>
      ))}
    </div>
  );
}

export default async function StatisticsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const kind = first(params.kind) === "grammar" ? "grammar" : "vocabulary";
  const presentation = getStatisticsPresentation(kind);
  const requestedPage = Number(first(params.page) ?? "1");

  const records = await loadExamTextRecords();
  const allItems = kind === "grammar"
    ? buildGrammarStatistics(records)
    : keepVocabularyWithMeanings(buildVocabularyStatistics(records), await getVocabularyLookup());
  const pageSize = presentation.pageSize;
  const paginated = paginateStatistics(allItems, requestedPage, pageSize);
  const pageHref = (page: number) => {
    const next = new URLSearchParams({ kind, page: String(page) });
    return `/statistics?${next.toString()}`;
  };
  const examCount = new Set(records.map((record) => record.examId)).size;

  return (
    <main className={`catalog-page analysis-page statistics-page is-${kind}`}>
      <CatalogHeader
        active="vocabulary"
        heroAsset={kind === "grammar" ? mascotAssets.grammarHero : mascotAssets.vocabularyHero}
        subtitle={presentation.headerSubtitle}
        title={presentation.headerTitle}
      />

      <section className="catalog-content analysis-studio statistics-content">
        <header className="analysis-intro" aria-labelledby="statistics-overview-title">
          <div>
            <p className="exam-analysis-kicker">
              <Sparkles aria-hidden="true" /> {presentation.eyebrow}
            </p>
            <h2 id="statistics-overview-title">{presentation.overviewTitle}</h2>
            <p>{presentation.overviewDescription}</p>
            <ul>
              <li>
                <b>{records.length.toLocaleString("vi-VN")}</b>
                <span>câu hỏi</span>
              </li>
              <li>
                <b>{allItems.length.toLocaleString("vi-VN")}</b>
                <span>{kind === "grammar" ? "mẫu ngữ pháp" : "từ vựng"}</span>
              </li>
              <li>
                <b>{examCount}</b>
                <span>kỳ thi</span>
              </li>
            </ul>
          </div>
          <div className="analysis-seal" aria-hidden="true">
            <small>{kind === "grammar" ? "문법" : "어휘"}</small>
            <strong>{kind === "grammar" ? "지도" : "색인"}</strong>
            <i>{kind === "grammar" ? "ATLAS" : "INDEX"}</i>
          </div>
        </header>

        <section className="statistics-workspace">
          <nav className="statistics-tabs" aria-label="Loại thống kê">
            <Link className={kind === "vocabulary" ? "active" : ""} href="/statistics?kind=vocabulary"><b aria-hidden="true">가</b><span><strong>Từ vựng</strong><small>Tra nghĩa và tần suất</small></span></Link>
            <Link className={kind === "grammar" ? "active" : ""} href="/statistics?kind=grammar"><b aria-hidden="true">–(으)</b><span><strong>Mẫu ngữ pháp</strong><small>Học mẫu trong đề thật</small></span></Link>
          </nav>

        {/* <div className="statistics-heading">
          <div><span>{kind === "vocabulary" ? "TRA CỨU NHANH" : "HỌC THEO TẦN SUẤT"}</span><h2>{presentation.resultsTitle}</h2></div>
          <p>Trang {paginated.page}/{paginated.totalPages} · {allItems.length.toLocaleString("vi-VN")} mục</p>
        </div> */}
        {presentation.resultLayout === "table"
          ? <VocabularyTable items={paginated.items} rankStart={(paginated.page - 1) * pageSize + 1} />
          : <GrammarCards items={paginated.items} rankStart={(paginated.page - 1) * pageSize + 1} />}
        {paginated.totalPages > 1 && (
          <nav className="statistics-pagination" aria-label="Phân trang kết quả">
            {paginated.page > 1 && <Link href={pageHref(paginated.page - 1)}>← Trang trước</Link>}
            <span>Trang <b>{paginated.page}</b> / {paginated.totalPages}</span>
            {paginated.page < paginated.totalPages && <Link href={pageHref(paginated.page + 1)}>Trang sau →</Link>}
          </nav>
        )}
        <p className="statistics-note">{kind === "vocabulary" ? "Từ được tách tự động từ nội dung câu hỏi, đáp án và bài nghe; các tiểu từ thông dụng đã được chuẩn hóa." : "Tần suất được tổng hợp từ câu hỏi, đáp án và bài nghe; hãy mở câu đề tham khảo để học mẫu trong ngữ cảnh."}</p>
        </section>
      </section>
      <CatalogFooter
        title="Kho dữ liệu TOPIK"
        description="Từ vựng và mẫu ngữ pháp được tổng hợp từ các đề thi hiện có."
      />
    </main>
  );
}
