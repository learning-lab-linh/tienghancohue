import type { ReactNode } from "react";
import { CatalogFooter, CatalogHeader } from "../../catalog-shell";
import { mascotAssets } from "../../mascot-assets";

export function GamesPageFrame({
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
    <main className={`catalog-page analysis-page vocabulary-games-page${play ? " is-play" : ""}`}>
      <CatalogHeader
        active="study"
        compact
        heroAsset={mascotAssets.gameHero}
        title={title}
        subtitle={subtitle}
      />
      <section className="catalog-content analysis-studio vocabulary-games-content">
        {children}
      </section>
      {play ? null : (
        <CatalogFooter title="Game từ vựng TOPIK" description="Mỗi ngày vài lượt ngắn để biến từ mới thành phản xạ." />
      )}
    </main>
  );
}
