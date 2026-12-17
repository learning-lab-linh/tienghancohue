import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, BarChart3, BookOpen, Headphones, Layers3, Menu, PlayCircle, Target, UsersRound } from "lucide-react";
import { BrandFooter } from "./catalog-shell";

export const metadata: Metadata = {
  title: "Tiếng Hàn Thu Huế — Mở cánh cửa đến Hàn Quốc",
  description: "Học tiếng Hàn từ nền tảng, luyện thi TOPIK và ứng dụng vào giao tiếp thực tế.",
};

const reasons = [
  { title: "Phương pháp dễ hiểu", text: "Học từ gốc, nắm chắc kiến thức.", icon: Target },
  { title: "Lộ trình cá nhân", text: "Phù hợp từng trình độ và mục tiêu TOPIK.", icon: Layers3 },
  { title: "Luyện đề sát thực", text: "Đề bám sát cấu trúc thi mới nhất.", icon: BarChart3 },
  { title: "Đồng hành liên tục", text: "Hỗ trợ, giải đáp và định hướng kịp thời.", icon: Headphones },
];

export default function Home() {
  return (
    <main className="thu-hue-landing landing-reference">
      <header className="landing-reference-nav">
        <Link className="landing-reference-brand" href="/" aria-label="Tiếng Hàn Thu Huế - Trang chủ">
          <Image src="/brand/tienghancohue-logo.jpg" alt="Tiếng Hàn Thu Huế" width={58} height={58} priority />
          <span>TIẾNG HÀN<br /><b>THU HUẾ</b></span>
        </Link>
        <nav aria-label="Điều hướng trang"><a href="#phuong-phap">Phương pháp</a><a href="#lo-trinh">Lộ trình</a><a href="#hoc-lieu">Học liệu</a><a href="#lien-he">Liên hệ</a></nav>
        <Link className="landing-reference-cta" href="/topik/levels">Thử luyện TOPIK <span>↗</span></Link>
        <details className="landing-reference-menu"><summary aria-label="Mở menu"><Menu /></summary><div><a href="#phuong-phap">Phương pháp</a><a href="#lo-trinh">Lộ trình</a><a href="#lien-he">Liên hệ</a><Link href="/topik/levels">Thử luyện TOPIK</Link></div></details>
      </header>

      <section className="landing-reference-hero">
        <div className="landing-reference-hero-copy">
          <p className="landing-reference-kicker">HỌC TỪ GỐC · TIẾN BỘ TỪNG NGÀY</p>
          <h1>Mở cánh cửa<br /><em>đến Hàn Quốc.</em></h1>
          <p className="landing-reference-lead">Tiếng Hàn Thu Huế đồng hành cùng bạn từ chữ cái đầu tiên đến mục tiêu TOPIK — bằng lộ trình rõ ràng, gần gũi và có người hướng dẫn.</p>
          <div className="landing-reference-actions"><Link className="landing-reference-primary" href="/topik/levels">Bắt đầu luyện thi <ArrowRight /></Link><a className="landing-reference-secondary" href="#phuong-phap"><PlayCircle /> Khám phá phương pháp</a></div>
        </div>
        <div className="landing-reference-hero-art"><Image src="/brand/thu-hue-landing-hero.png" alt="Cung điện Hàn Quốc và hoa anh đào" width={1000} height={620} priority /></div>
      </section>

      <section className="landing-reference-benefits" aria-label="Điểm nổi bật"><span><BookOpen /> <b>Lộ trình<br />rõ ràng</b></span><i /><span><UsersRound /> <b>Giảng viên<br />kinh nghiệm</b></span><i /><span><BarChart3 /> <b>Hiệu quả<br />thực tế</b></span></section>

      <section className="landing-reference-reasons" id="phuong-phap"><div className="landing-reference-section-title"><p>VÌ SAO CHỌN</p><h2>Tiếng Hàn Thu Huế?</h2></div><div className="landing-reference-reason-grid">{reasons.map(({ title, text, icon: Icon }) => <article key={title}><span className="landing-reference-reason-icon"><Icon /></span><div><h3>{title}</h3><p>{text}</p></div></article>)}</div></section>

      <section className="landing-reference-path" id="lo-trinh"><div><h2>Không cần đi nhanh.<br />Chỉ cần đi <em>đúng.</em></h2><p>Mỗi buổi học là một bước nhỏ có chủ đích, giúp bạn tiến gần hơn đến mục tiêu.</p><Link href="/topik/levels">Xem trải nghiệm học <ArrowRight /></Link></div><Image src="/brand/topik-hero.png" alt="Sách và bàn học tiếng Hàn" width={800} height={480} /></section>

      <section className="landing-reference-contact" id="lien-he"><div><p>Sẵn sàng bắt đầu?</p><h2>Học tiếng Hàn,<br /><em>học cùng nhau.</em></h2><a href="tel:0774209999">☎ &nbsp;Liên hệ trực tiếp cô Huế · 0774 209 999</a></div><Image src="/brand/thu-hue-landing-hero.png" alt="Seoul Tower giữa hoa anh đào" width={700} height={430} /></section>

      <BrandFooter id="hoc-lieu" />
    </main>
  );
}
