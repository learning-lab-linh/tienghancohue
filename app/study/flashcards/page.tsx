import Link from "next/link";
import { CatalogFooter, CatalogHeader } from "../../catalog-shell";
import { mascotAssets, type MascotAsset } from "../../mascot-assets";
import { FlashcardSession } from "./flashcard-session";
import { loadFlashcards } from "./flashcard-payload";
import type { FlashcardKind } from "./flashcard-data";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

const presentation: Record<FlashcardKind, {
  title: string;
  description: string;
  hero: MascotAsset;
  eyebrow: string;
  heading: string;
  intro: string;
  footerTitle: string;
  footerDescription: string;
}> = {
  vocabulary: {
    title: "Flashcard từ vựng TOPIK",
    description: "Học từ vựng TOPIK bằng thẻ lật và nghĩa tiếng Việt.",
    hero: mascotAssets.flashcardHero,
    eyebrow: "FLASHCARD TỪ VỰNG",
    heading: "Nhìn từ trước, tự đoán rồi mới lật thẻ",
    intro: "Mỗi thẻ được lấy từ đề TOPIK thật. Nhìn từ, tự đoán rồi lật để xem nghĩa tiếng Việt.",
    footerTitle: "Flashcard từ vựng TOPIK",
    footerDescription: "Học ít mỗi ngày, ôn lại đúng lúc và nhớ từ trong thời gian dài.",
  },
  grammar: {
    title: "Flashcard ngữ pháp TOPIK",
    description: "Học mẫu ngữ pháp TOPIK bằng thẻ lật, nghĩa tiếng Việt và câu ví dụ trong đề thi.",
    hero: mascotAssets.grammarHero,
    eyebrow: "FLASHCARD NGỮ PHÁP",
    heading: "Nhìn mẫu trước, tự nhớ nghĩa rồi mới lật thẻ",
    intro: "Mỗi thẻ gom mẫu ngữ pháp hay gặp trong đề TOPIK và một hoặc hai câu ví dụ thực tế.",
    footerTitle: "Flashcard ngữ pháp TOPIK",
    footerDescription: "Ôn mẫu theo tần suất đề thi và nhớ cách dùng qua câu ví dụ.",
  },
};

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const kind: FlashcardKind = first(params.kind) === "grammar" ? "grammar" : "vocabulary";
  return {
    title: presentation[kind].title,
    description: presentation[kind].description,
  };
}

export const revalidate = 86_400;

export default async function FlashcardsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const kind: FlashcardKind = first(params.kind) === "grammar" ? "grammar" : "vocabulary";
  const copy = presentation[kind];
  const cards = await loadFlashcards(kind);

  return (
    <main className={`catalog-page flashcards-page is-${kind}`}>
      <CatalogHeader
        active="flashcards"
        compact
        heroAsset={copy.hero}
        title={kind === "grammar" ? "Flashcard ngữ pháp" : "Flashcard từ vựng"}
        subtitle={kind === "grammar" ? "Lật thẻ · Câu ví dụ · Nhớ lâu" : "Lật thẻ · Nghĩa tiếng Việt · Nhớ lâu"}
      />
      <section className="catalog-content flashcards-content">
        <header className="flashcards-intro">
          <span>{copy.eyebrow}</span>
          <h2>{copy.heading}</h2>
          <p>{copy.intro}</p>
        </header>

        <nav className="flashcard-tabs" aria-label="Loại flashcard">
          <Link className={kind === "vocabulary" ? "active" : ""} href="/study/flashcards?kind=vocabulary">
            <b aria-hidden="true">가</b>
            <span><strong>Từ vựng</strong><small>Từ trong đề thi</small></span>
          </Link>
          <Link className={kind === "grammar" ? "active" : ""} href="/study/flashcards?kind=grammar">
            <b aria-hidden="true">–(으)</b>
            <span><strong>Ngữ pháp</strong><small>Mẫu trong đề thật</small></span>
          </Link>
        </nav>

        {kind === "grammar"
          ? <FlashcardSession cards={cards} kind="grammar" />
          : <FlashcardSession cards={cards} kind="vocabulary" />}
      </section>
      <CatalogFooter
        title={copy.footerTitle}
        description={copy.footerDescription}
      />
    </main>
  );
}
