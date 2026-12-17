import type { OfficialIbtTutorialData } from "./official-ibt-tutorial-data";

export function OfficialIbtTutorial({ tutorial }: { tutorial: OfficialIbtTutorialData }) {
  return (
    <main className="ibt-official-page">
      <iframe
        allow="autoplay"
        className="ibt-official-frame"
        loading="eager"
        src={tutorial.sourceUrl}
        title={tutorial.title}
      >
        <a href={tutorial.sourceUrl}>Mở bài trải nghiệm TOPIK II IBT chính thức</a>
      </iframe>
    </main>
  );
}
