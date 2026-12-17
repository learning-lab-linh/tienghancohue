"use client";
import { useGameContent } from "@/lib/content/game-context";
import { compactGrammarPatternLabel } from "./grammar-synonym-atlas-utils";

export function GrammarSynonymAtlas({ showIntro = true }: { showIntro?: boolean }) {
  const { grammarSynonymGroups } = useGameContent();
  return (
    <section
      aria-labelledby={showIntro ? "grammar-synonym-atlas-title" : undefined}
      className={`grammar-synonym-atlas${showIntro ? "" : " is-embedded"}`}
    >
      {showIntro ? (
        <header className="grammar-synonym-atlas-heading">
          <p className="exam-analysis-kicker">BẢN ĐỒ ĐỒNG NGHĨA</p>
          <h2 id="grammar-synonym-atlas-title">49 nhóm mẫu có thể thay nhau</h2>
          <p>
            Mỗi thẻ là một chủ đề ngữ pháp. Các dòng nối bằng ↕ là mẫu gần nghĩa — hay gặp khi làm game{" "}
            <strong>Mẫu đồng nghĩa</strong>.
          </p>
        </header>
      ) : null}
      <div className="grammar-synonym-atlas-grid">
        {grammarSynonymGroups.map((group, index) => {
          const members = [group.term, ...group.synonyms];
          const groupNumber = group.groupNumber ?? index + 1;
          const groupTitle = group.groupTitle ?? group.meaning;

          return (
            <article className="grammar-synonym-atlas-card" key={group.term}>
              <header>
                <h3>
                  Group {String(groupNumber).padStart(2, "0")} — {groupTitle}
                </h3>
              </header>
              <div aria-label={`Chuỗi mẫu đồng nghĩa: ${group.meaning}`} className="grammar-synonym-chain">
                {members.map((pattern, memberIndex) => (
                  <div className="grammar-synonym-chain-item" key={pattern}>
                    <span lang="ko" title={pattern}>{compactGrammarPatternLabel(pattern)}</span>
                    {memberIndex < members.length - 1 ? <span aria-hidden="true" className="grammar-synonym-chain-link">↕</span> : null}
                  </div>
                ))}
              </div>
              <p>{group.meaning}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
