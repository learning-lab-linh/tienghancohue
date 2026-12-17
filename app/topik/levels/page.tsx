import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const levels = [
  {
    href: "/topik?level=TOPIK%20I",
    level: "TOPIK I",
    rank: "Cấp I",
    description: "(1급 – 2급)",
    points: ["Dành cho người mới bắt đầu", "Luyện nền tảng tiếng Hàn", "Mục tiêu: đạt TOPIK 1 – 2급"],
  },
  {
    href: "/topik?level=TOPIK%20II",
    level: "TOPIK II",
    rank: "Cấp II",
    description: "(3급 – 6급)",
    points: ["Dành cho người đã có nền tảng", "Luyện chuyên sâu 4 kỹ năng", "Mục tiêu: đạt TOPIK 3 – 6급"],
  },
] as const;

export default function TopikLevelPage() {
  return (
    <main className="min-h-screen bg-[#f7faff] font-sans text-[#153d70]">
      <header className="mx-auto flex h-[76px] w-[min(1120px,calc(100%-32px))] items-center justify-between">
        <Link href="/" className="text-3xl leading-none text-[#153d70] no-underline transition hover:text-[#d9284b]" aria-label="Quay lại trang chủ">←</Link>
        <Link href="/" className="inline-flex items-center gap-2 text-[11px] font-black tracking-[.09em] text-[#153d70] no-underline" aria-label="Tiếng Hàn Thu Huế - Trang chủ">
          <Image src="/brand/tienghancohue-logo.jpg" alt="Tiếng Hàn Thu Huế" width={48} height={48} priority />
          <span>TIẾNG HÀN<br /><b className="text-[#d9284b]">THU HUẾ</b></span>
        </Link>
      </header>

      <section className="mx-auto grid w-[min(1120px,calc(100%-32px))] overflow-hidden rounded-[28px] bg-gradient-to-br from-[#edf5ff] via-white to-[#fff3f7] shadow-[0_18px_45px_rgb(21_61_112_/_8%)] md:grid-cols-[.9fr_1.1fr]" aria-labelledby="topik-level-title">
        <div className="order-2 flex flex-col justify-center px-6 py-8 text-center md:order-1 md:px-12 md:py-16 md:text-left">
          <p className="mb-3 text-xs font-black tracking-[.14em] text-[#d9284b]">THƯ VIỆN LUYỆN THI · TOPIK</p>
          <h1 id="topik-level-title" className="m-0 font-serif text-[clamp(38px,5vw,64px)] font-black leading-[.98] tracking-[-.06em] text-[#153d70]">Bạn muốn luyện thi<br /><em className="text-[#d9284b]">TOPIK cấp nào?</em></h1>
          <p className="mx-auto mt-5 max-w-xl text-sm leading-6 text-[#526985] md:mx-0 md:text-base">Chọn cấp độ phù hợp với mục tiêu và trình độ hiện tại của bạn.</p>
        </div>
        <div className="order-1 flex min-h-[220px] items-end justify-center overflow-hidden px-4 pt-5 md:order-2 md:min-h-[360px] md:px-8" aria-hidden="true">
          <Image className="h-full w-full object-contain object-bottom" src="/brand/topik-hero.png" alt="" width={620} height={360} priority />
        </div>
      </section>

      <section className="mx-auto grid w-[min(1000px,calc(100%-32px))] gap-4 py-7 md:grid-cols-2 md:gap-5 md:py-10" aria-label="Chọn cấp độ TOPIK">
        {levels.map((item) => (
          <Link href={item.href} className={`group grid min-h-[210px] grid-cols-[120px_minmax(0,1fr)_24px] items-center gap-4 rounded-[20px] border p-5 shadow-[0_10px_24px_rgb(49_92_148_/_8%)] no-underline transition hover:-translate-y-1 hover:shadow-[0_16px_32px_rgb(49_92_148_/_14%)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d9284b] ${item.level === "TOPIK I" ? "border-[#ff9db3] bg-gradient-to-br from-[#fff3f6] to-white" : "border-[#8db5ee] bg-gradient-to-br from-[#f0f6ff] to-white"}`} key={item.level}>
            <div className={`border-r pr-3 ${item.level === "TOPIK I" ? "border-[#b51f38] text-[#b51f38]" : "border-[#153d70] text-[#153d70]"}`}><strong className="inline-block rounded-lg bg-current px-2.5 py-1.5 text-sm text-white">{item.level}</strong><h2 className="mt-4 font-serif text-3xl font-black leading-none">{item.rank}</h2><small className="text-base font-extrabold">{item.description}</small></div>
            <div className="grid gap-2.5 text-[#153d70]">{item.points.map((point) => <span className="flex items-start gap-2 text-xs font-bold leading-5 md:text-sm" key={point}><b className="text-lg leading-5 text-[#d9284b]">✓</b>{point}</span>)}</div>
            <span className={`grid h-8 w-8 place-items-center rounded-full bg-white transition group-hover:translate-x-1 ${item.level === "TOPIK I" ? "text-[#b51f38]" : "text-[#153d70]"}`}><ArrowRight className="h-5 w-5" /></span>
          </Link>
        ))}
      </section>

      <p className="pb-8 text-center text-xs text-[#8795a7]">Bạn có thể quay lại đổi cấp độ bất cứ lúc nào.</p>
    </main>
  );
}
