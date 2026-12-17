import Link from "next/link";
import { ArrowLeft, BookOpenCheck, CheckCircle2, FilePenLine, Info } from "lucide-react";
import { CatalogFooter, CatalogHeader } from "../../catalog-shell";
import { mascotAssets } from "../../mascot-assets";

export const metadata = {
  title: "Văn phong -ㄴ/는다 trong bài viết TOPIK",
  description: "Cách chia và sử dụng văn phong 한다체 cho câu 53 TOPIK II.",
};

const forms = [
  { label: "Động từ có patchim", rule: "받침 O → -는다", examples: ["먹다 → 먹는다", "읽다 → 읽는다", "증가하다 → 증가한다"] },
  { label: "Động từ không có patchim", rule: "받침 X → -ㄴ다", examples: ["가다 → 간다", "보이다 → 보인다", "차지하다 → 차지한다"] },
  { label: "Động từ có patchim ㄹ", rule: "Bỏ ㄹ rồi thêm -ㄴ다", examples: ["살다 → 산다", "만들다 → 만든다", "늘다 → 는다"] },
];

export default function PlainStyleLessonPage() {
  return (
    <main className="catalog-page writing-page plain-style-page">
      <CatalogHeader
        active="study"
        heroAsset={mascotAssets.grammarHero}
        subtitle="Viết thống nhất · Chia đúng đuôi · Áp dụng vào câu 53"
        title="Văn phong 한다체 · -ㄴ/는다"
      />
      <article className="catalog-content plain-style-content">
        <Link className="plain-style-back" href="/writing"><ArrowLeft aria-hidden="true" /> Quay lại luyện viết câu 53</Link>

        <header className="plain-style-intro">
          <p><BookOpenCheck aria-hidden="true" /> BÀI HỌC NGẮN</p>
          <h1>Khi nào dùng -ㄴ/는다?</h1>
          <span>Trong câu 53, hãy dùng văn phong viết trang trọng, khách quan và kết thúc câu nhất quán bằng dạng <b>-다</b>. Với động từ ở hiện tại, dạng tiêu biểu là <b>-ㄴ/는다</b>.</span>
        </header>

        <section className="plain-style-section" aria-labelledby="plain-verb-title">
          <div className="plain-style-heading"><span>01</span><div><h2 id="plain-verb-title">Cách chia động từ hiện tại</h2><p>Nhìn patchim của thân động từ sau khi bỏ 다.</p></div></div>
          <div className="plain-style-form-grid">
            {forms.map((form) => <article key={form.label}><small>{form.label}</small><h3 lang="ko">{form.rule}</h3><ul>{form.examples.map((example) => <li lang="ko" key={example}>{example}</li>)}</ul></article>)}
          </div>
        </section>

        <section className="plain-style-section" aria-labelledby="plain-other-title">
          <div className="plain-style-heading"><span>02</span><div><h2 id="plain-other-title">Tính từ và danh từ</h2><p>Không gắn -ㄴ/는다 vào mọi loại từ.</p></div></div>
          <div className="plain-style-compare">
            <article><small>TÍNH TỪ</small><h3 lang="ko">Giữ dạng -다</h3><p lang="ko">높다 → 높다 · 많다 → 많다<br />크다 → 크다 · 없다 → 없다</p></article>
            <article><small>DANH TỪ</small><h3 lang="ko">N이다 / N가 아니다</h3><p lang="ko">원인은 비용 증가이다.<br />가장 큰 집단은 40대이다.</p></article>
            <article><small>QUÁ KHỨ</small><h3 lang="ko">-았/었다 · -하였다</h3><p lang="ko">증가했다 · 감소하였다<br />높게 나타났다</p></article>
          </div>
        </section>

        <section className="plain-style-section" aria-labelledby="plain-topik-title">
          <div className="plain-style-heading"><span>03</span><div><h2 id="plain-topik-title">Mẫu dùng nhiều trong câu 53</h2><p>Ưu tiên các câu mô tả khách quan, ngắn và rõ.</p></div></div>
          <ol className="plain-style-sentences">
            <li><code>조사 결과는 다음과 같다.</code><span>Kết quả khảo sát như sau.</span></li>
            <li><code>A에서 B로 증가하였다.</code><span>Đã tăng từ A lên B.</span></li>
            <li><code>G1은 증가한 반면, G2는 감소하였다.</code><span>G1 tăng, trái lại G2 giảm.</span></li>
            <li><code>가장 높게 나타났다.</code><span>Được ghi nhận là cao nhất.</span></li>
            <li><code>그 원인은 C1과 C2 때문이다.</code><span>Nguyên nhân là C1 và C2.</span></li>
            <li><code>앞으로 F에 이를 것으로 전망된다.</code><span>Dự kiến trong tương lai sẽ đạt F.</span></li>
          </ol>
        </section>

        <aside className="plain-style-warning">
          <Info aria-hidden="true" />
          <div><h2>Không trộn với -습니다 hoặc -아요/어요</h2><p><del>증가했습니다. 그 원인은 비용 때문이다.</del><br /><b>증가하였다. 그 원인은 비용 때문이다.</b></p></div>
        </aside>

        <section className="plain-style-check" aria-labelledby="plain-check-title">
          <h2 id="plain-check-title"><CheckCircle2 aria-hidden="true" /> Kiểm tra trước khi nộp</h2>
          <ul><li>Mọi câu đều kết thúc theo cùng văn phong <b>-다</b>.</li><li>Động từ hiện tại đã chọn đúng <b>-ㄴ다</b> hoặc <b>-는다</b>.</li><li>Tính từ không bị gắn nhầm <b>-ㄴ/는다</b>.</li><li>Không dùng đuôi hội thoại <b>-아요/어요</b>.</li></ul>
          <Link href="/writing"><FilePenLine aria-hidden="true" /> Áp dụng vào bài luyện</Link>
        </section>
      </article>
      <CatalogFooter title="TOPIK II 쓰기 문체" description="Nắm chắc văn phong -다 trước khi luyện câu 53." />
    </main>
  );
}
