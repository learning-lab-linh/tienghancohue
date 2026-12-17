import Link from "next/link";
import { ShadowingLink } from "@/components/shadowing-link";
import {
  ArrowRight,
  BarChart3,
  BookOpenText,
  HandHeart,
  Download,
  FilePenLine,
  Headphones,
  Layers3,
  LibraryBig,
  Languages,
  ListChecks,
  MonitorPlay,
  Sparkles,
  Target,
} from "lucide-react";
import { CatalogFooter, CatalogHeader } from "../catalog-shell";
import { mascotAssets } from "../mascot-assets";
import { getExamCatalog } from "@/lib/content/entities-reader";
import { examHasSection } from "@/lib/content/entities-model";
import { studyAnalyzeHref, studyPracticeHref, studyTypesHref } from "../exam-route";

export const metadata = {
  title: "Học tập TOPIK — lộ trình nghe, đọc, viết",
  description: "Phân tích đề thi TOPIK, học theo dạng câu, shadowing phim Hàn, flashcard và game từ vựng.",
  alternates: { canonical: "/study" },
};

const levels = [
  { level: "TOPIK I", number: "1", description: "Xây nền từ vựng và làm quen cấu trúc câu hỏi cơ bản.", tone: "sky" },
  { level: "TOPIK II", number: "2", description: "Rèn tốc độ, suy luận và chiến thuật cho câu hỏi nâng cao.", tone: "navy" },
] as const;

export default async function StudyPage() {
  const exams = await getExamCatalog();
  return (
    <main className="catalog-page study-dashboard">
      <CatalogHeader
        active="study"
        subtitle="Một lộ trình rõ ràng từ hiểu dạng đến làm đúng"
        title="Học TOPIK có chiến lược"
        heroAsset={mascotAssets.roadmapHero}
      />
      <section className="catalog-content study-dashboard-content">
        <section className="study-welcome" data-tour="study" aria-labelledby="study-welcome-title">
          <div>
            <p className="study-eyebrow"><Sparkles aria-hidden="true" /> TRUNG TÂM HỌC TẬP</p>
            <h2 id="study-welcome-title">Hôm nay bạn muốn tiến bộ theo cách nào?</h2>
            <p>Chọn một mục tiêu. Mỗi lộ trình đều sử dụng câu hỏi thật từ {exams.length} kỳ thi TOPIK.</p>
          </div>
          <ol aria-label="Quy trình học đề xuất">
            <li><b>01</b><span>Hiểu dạng</span></li>
            <li><b>02</b><span>Luyện câu</span></li>
            <li><b>03</b><span>Phân tích đề</span></li>
          </ol>
        </section>

        <section className="study-today" aria-labelledby="study-today-title">
          <div className="study-today-heading">
            <div>
              <p className="study-eyebrow"><Target aria-hidden="true" /> HÔM NAY</p>
              <h2 id="study-today-title">Chọn một việc nhỏ để tiến bộ</h2>
            </div>
            <span>Không cần mở cả thư viện. Bắt đầu bằng một hoạt động phù hợp với nhịp học hôm nay.</span>
          </div>
          <nav className="study-today-actions" aria-label="Hoạt động học được đề xuất">
            <Link className="study-today-action" href="/study/pictures">
              <span><b>Học qua hình ảnh</b><small>Quan sát và tự viết câu</small></span><ArrowRight aria-hidden="true" />
            </Link>
            <Link className="study-today-action is-primary" href={studyPracticeHref()}>
              <span><b>Luyện 10 câu</b><small>Rèn phản xạ theo dạng</small></span><ArrowRight aria-hidden="true" />
            </Link>
            <ShadowingLink className="study-today-action" href="/study/shadowing">
              <span><b>Nghe và nói theo</b><small>Một đoạn hội thoại ngắn</small></span><ArrowRight aria-hidden="true" />
            </ShadowingLink>
            <Link className="study-today-action" href="/study/stories">
              <span><b>Đọc một đoạn truyện</b><small>Học từ trong ngữ cảnh</small></span><ArrowRight aria-hidden="true" />
            </Link>
          </nav>
        </section>

        <section className="study-mode-grid" aria-label="Chọn cách học">
          <article className="study-mode-card is-ibt">
            <div className="study-mode-icon"><MonitorPlay aria-hidden="true" /></div>
            <p>ĐỀ IBT CHÍNH THỨC</p>
            <h2>Trải nghiệm TOPIK II IBT</h2>
            <span>Làm trọn bộ mẫu chính thức: Nghe 30 câu, Đọc 30 câu và Viết 3 câu trong giao diện TOPIK nguyên bản.</span>
            <Link href="/study/ibt">Mở đề IBT chính thức <ArrowRight aria-hidden="true" /></Link>
          </article>
          <article className="study-mode-card">
            <div className="study-mode-icon"><BookOpenText aria-hidden="true" /></div>
            <p>ĐỌC TRUYỆN · 한–베</p>
            <h2>Đọc vì tò mò, nhớ nhờ câu chuyện</h2>
            <span>Truyện song ngữ Hàn–Việt, giải nghĩa từ theo ngữ cảnh và lưu vị trí để đọc tiếp.</span>
            <Link href="/study/stories">Mở thư viện truyện <ArrowRight aria-hidden="true" /></Link>
          </article>
          <article className="study-mode-card">
            <div className="study-mode-icon"><Headphones aria-hidden="true" /></div>
            <p>NGHE & NÓI THEO</p>
            <h2>Shadowing qua phim Hàn</h2>
            <span>Nghe từng câu thoại, xem bản dịch và luyện nói theo nhịp điệu của nhân vật.</span>
            <ShadowingLink href="/study/shadowing">Thử bài Shadowing <ArrowRight aria-hidden="true" /></ShadowingLink>
          </article>
          <article className="study-mode-card is-writing">
            <div className="study-mode-icon"><FilePenLine aria-hidden="true" /></div>
            <p>TOPIK II · 쓰기 53번</p>
            <h2>Luyện viết phân tích biểu đồ</h2>
            <span>Viết trực tiếp với toàn bộ đề công khai, bộ đếm 200–300 ký tự và checklist tự chấm.</span>
            <Link href="/writing">Mở kho đề viết <ArrowRight aria-hidden="true" /></Link>
          </article>
          <article className="study-mode-card is-primary">
            <div className="study-mode-icon"><Target aria-hidden="true" /></div>
            <p>ĐỀ XUẤT BẮT ĐẦU</p>
            <h2>Luyện câu theo dạng</h2>
            <span>Làm từng câu, nhận đáp án và giải thích ngay khi chọn sai.</span>
            <Link href={studyPracticeHref()}>Bắt đầu luyện <ArrowRight aria-hidden="true" /></Link>
          </article>
          <article className="study-mode-card">
            <div className="study-mode-icon"><Layers3 aria-hidden="true" /></div>
            <p>HỌC CÓ HỆ THỐNG</p>
            <h2>Hiểu từng dạng câu</h2>
            <span>Nhận diện yêu cầu, cấu trúc và chiến thuật giải theo kỹ năng.</span>
            <Link href={studyTypesHref("TOPIK I", "reading")}>Khám phá các dạng <ArrowRight aria-hidden="true" /></Link>
          </article>
          <article className="study-mode-card">
            <div className="study-mode-icon"><BarChart3 aria-hidden="true" /></div>
            <p>ĐÀO SÂU KẾT QUẢ</p>
            <h2>Phân tích một đề</h2>
            <span>Xem cấu trúc, nhóm dạng và từ khóa của một kỳ thi cụ thể.</span>
            <Link href={studyAnalyzeHref(exams[0].id, "TOPIK II", "reading")}>Phân tích đề mới nhất <ArrowRight aria-hidden="true" /></Link>
          </article>
          <article className="study-mode-card is-grammar">
            <div className="study-mode-icon"><BookOpenText aria-hidden="true" /></div>
            <p>TOPIK II · 115 MẪU</p>
            <h2>Game ngữ pháp nâng cao</h2>
            <span>Phản xạ nghĩa, nhận mẫu qua ví dụ, mẹo nhớ và ghép cặp — 115 mẫu TOPIK II.</span>
            <Link href="/study/grammar-games">Chơi game ngữ pháp <ArrowRight aria-hidden="true" /></Link>
          </article>
          <article className="study-mode-card is-hanja">
            <div className="study-mode-icon"><Languages aria-hidden="true" /></div>
            <p>MỞ RỘNG VỐN TỪ</p>
            <h2>Học từ Hán–Hàn</h2>
            <span>Từ một âm Hàn, nối sang âm Hán–Việt và cả nhóm từ thường gặp.</span>
            <Link href="/study/hanja">Học theo âm Hán–Hàn <ArrowRight aria-hidden="true" /></Link>
          </article>
          <article className="study-mode-card is-donate">
            <div className="study-mode-icon"><HandHeart aria-hidden="true" /></div>
            <p>ĐỒNG HÀNH CÙNG DỰ ÁN</p>
            <h2>Ủng hộ TOPIK</h2>
            <span>Giúp duy trì máy chủ và phát triển thêm nội dung học miễn phí.</span>
            <Link href="/donate">Gửi một lời động viên <ArrowRight aria-hidden="true" /></Link>
          </article>
          <article className="study-mode-card is-download">
            <div className="study-mode-icon"><Download aria-hidden="true" /></div>
            <p>HỌC NGOẠI TUYẾN</p><h2>Tải đề & sách TOPIK</h2>
            <span>Tải file nghe của các kỳ thi và sổ tay ôn tập miễn phí.</span>
            <Link href="/downloads">Mở thư viện tải xuống <ArrowRight aria-hidden="true" /></Link>
          </article>
        </section>

        <section className="study-section" aria-labelledby="study-level-title">
          <header className="study-section-heading">
            <div><p>CHỌN TRÌNH ĐỘ</p><h2 id="study-level-title">Đi thẳng vào phần bạn cần</h2></div>
            <span>Nghe và đọc được tách riêng để bạn tập trung đúng kỹ năng.</span>
          </header>
          <div className="study-level-grid">
            {levels.map((item) => (
              <article className={`study-level-card is-${item.tone}`} key={item.level}>
                <header><span>LEVEL {item.number}</span><h3>{item.level}</h3><p>{item.description}</p></header>
                <nav aria-label={`Kỹ năng ${item.level}`}>
                  <Link href={studyTypesHref(item.level, "listening")}><Headphones aria-hidden="true" /><span><small>듣기</small>Học dạng nghe</span><ArrowRight aria-hidden="true" /></Link>
                  <Link href={studyTypesHref(item.level, "reading")}><BookOpenText aria-hidden="true" /><span><small>읽기</small>Học dạng đọc</span><ArrowRight aria-hidden="true" /></Link>
                </nav>
              </article>
            ))}
          </div>
        </section>

        <section className="study-section study-exam-library" aria-labelledby="study-exam-title">
          <header className="study-section-heading">
            <div><p><LibraryBig aria-hidden="true" /> THƯ VIỆN ĐỀ</p><h2 id="study-exam-title">Phân tích theo kỳ thi</h2></div>
            <span>Chọn đề, trình độ và kỹ năng trên cùng một hàng.</span>
          </header>
          <div className="study-exam-list">
            {exams.map((exam, index) => (
              <article className={index === 0 ? "is-latest" : ""} key={exam.id}>
                <div className="study-exam-id"><span>{exam.year}</span><strong>Đề {exam.id}</strong>{index === 0 && <small>MỚI NHẤT</small>}</div>
                <nav aria-label={`Phân tích đề ${exam.id}`}>
                  {examHasSection(exam, "TOPIK I", "listening") && <Link href={studyAnalyzeHref(exam.id, "TOPIK I", "listening")}><Headphones aria-hidden="true" /> I · Nghe</Link>}
                  {examHasSection(exam, "TOPIK I", "reading") && <Link href={studyAnalyzeHref(exam.id, "TOPIK I", "reading")}><BookOpenText aria-hidden="true" /> I · Đọc</Link>}
                  {examHasSection(exam, "TOPIK II", "listening") && <Link href={studyAnalyzeHref(exam.id, "TOPIK II", "listening")}><Headphones aria-hidden="true" /> II · Nghe</Link>}
                  {examHasSection(exam, "TOPIK II", "reading") && <Link href={studyAnalyzeHref(exam.id, "TOPIK II", "reading")}><BookOpenText aria-hidden="true" /> II · Đọc</Link>}
                </nav>
                <ListChecks aria-hidden="true" className="study-exam-mark" />
              </article>
            ))}
          </div>
        </section>
      </section>
      <CatalogFooter
        title="Học TOPIK có chiến lược"
        description="Hiểu dạng, luyện câu và phân tích đề trong cùng một lộ trình."
      />
    </main>
  );
}
