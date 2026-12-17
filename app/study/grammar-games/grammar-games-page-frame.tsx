import type { ReactNode } from "react";
import { CatalogFooter, CatalogHeader } from "../../catalog-shell";
import { mascotAssets } from "../../mascot-assets";

export function GrammarGamesPageFrame({
  title,
  subtitle,
  play = false,
  children,
}: {
  title: string;
  subtitle: string;
  play?: boolean;
  children: ReactNode;
}) {
  return (
    <main className={`catalog-page analysis-page grammar-games-page${play ? " is-play" : ""}`}>
      <CatalogHeader
        active="study"
        compact
        heroAsset={mascotAssets.grammarHero}
        title={title}
        subtitle={subtitle}
      />
      <section className="catalog-content analysis-studio grammar-games-content">
        {children}
      </section>
      {play ? null : (
        <CatalogFooter title="Game ngữ pháp TOPIK II" description="115 mẫu ngữ pháp nâng cao — phản xạ nhanh, nhớ lâu." />
      )}
    </main>
  );
}
