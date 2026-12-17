"use client";

import Link from "next/link";
import { Fragment, useEffect, useMemo, useState } from "react";
import { ArrowRight, BookMarked, Check, ChevronRight, Layers3, LibraryBig, RotateCcw, Search, Sparkles } from "lucide-react";
import { studyHanjaLibraryHref } from "../../exam-route";
import { buildHanjaQuestion, compoundsForSyllable, filterHanjaFamilies, formatHanjaPrompt, hanjaFamilies, nextHanjaFamilyId, progressPercent, type HanjaDictionaryEntry, type HanjaCompound, type HanjaTopic } from "./hanja-data";

const progressKey = "topik:hanja:completed";
const topics: Array<"Tất cả" | HanjaTopic> = ["Tất cả", "Sơ cấp", "Đời sống", "Xã hội", "Học thuật"];

function KoreanWithRoot({ korean, syllable }: { korean: string; syllable: string }) {
  const parts = korean.split(syllable);
  return (
    <b>
      {parts.map((part, index) => (
        <Fragment key={`${korean}-${index}`}>
          {part}
          {index < parts.length - 1 ? <mark>{syllable}</mark> : null}
        </Fragment>
      ))}
    </b>
  );
}

export function HanjaLearning({ dictionary: verifiedHanjaDictionary }: { dictionary: HanjaDictionaryEntry[] }) {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState<(typeof topics)[number]>("Tất cả");
  const [selectedId, setSelectedId] = useState(hanjaFamilies[0].id);
  const [completed, setCompleted] = useState<string[]>([]);
  const [answer, setAnswer] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(progressKey) ?? "[]");
      if (Array.isArray(saved)) setCompleted(saved.filter((item): item is string => typeof item === "string"));
    } catch {
      localStorage.removeItem(progressKey);
    }
  }, []);

  const compoundsByFamily = useMemo(() => {
    const map = new Map<string, HanjaCompound[]>();
    for (const family of hanjaFamilies) {
      map.set(family.id, compoundsForSyllable(verifiedHanjaDictionary, family.syllable, family.words, true));
    }
    return map;
  }, [verifiedHanjaDictionary]);

  const visibleFamilies = useMemo(() => {
    const scoped = topic === "Tất cả" ? hanjaFamilies : hanjaFamilies.filter((family) => family.topic === topic);
    return filterHanjaFamilies(scoped, query);
  }, [query, topic]);
  const selected = hanjaFamilies.find((family) => family.id === selectedId) ?? hanjaFamilies[0];
  const compounds = compoundsByFamily.get(selected.id) ?? [];
  const question = buildHanjaQuestion(hanjaFamilies, selected.id);
  const percentage = progressPercent(completed, hanjaFamilies);

  function toggleCompleted() {
    const next = completed.includes(selected.id) ? completed.filter((id) => id !== selected.id) : [...completed, selected.id];
    setCompleted(next);
    localStorage.setItem(progressKey, JSON.stringify(next));
  }

  function chooseFamily(id: string) {
    setSelectedId(id);
    setAnswer(null);
  }

  function chooseNextFamily() {
    chooseFamily(nextHanjaFamilyId(hanjaFamilies, selected.id));
  }

  return (
    <>
      <header className="analysis-intro" aria-labelledby="hanja-overview-title">
        <div>
          <p className="exam-analysis-kicker">
            <Sparkles aria-hidden="true" /> HÁN–HÀN THEO HỌ TỪ
          </p>
          <h2 id="hanja-overview-title">Học một gốc, mở khóa cả họ từ</h2>
          <p>Nhận diện âm Hán–Việt phía sau tiếng Hàn để đoán nghĩa nhanh hơn trong bài đọc TOPIK.</p>
          <ul>
            <li>
              <b>{hanjaFamilies.length}</b>
              <span>họ từ</span>
            </li>
            <li>
              <b>{percentage}%</b>
              <span>đã học</span>
            </li>
            <li>
              <Link href={studyHanjaLibraryHref()}>
                <b>{verifiedHanjaDictionary.length.toLocaleString("vi-VN")}</b>
                <span>từ thư viện</span>
              </Link>
            </li>
          </ul>
        </div>
        <div className="analysis-seal" aria-hidden="true">
          <small>漢字</small>
          <strong>학</strong>
          <i>HANJA</i>
        </div>
      </header>

      <section className="hanja-toolbar" aria-label="Lọc bài Hán–Hàn">
        {/* <label><Search aria-hidden="true" /><input aria-label="Tìm âm và từ Hán–Hàn" autoComplete="off" name="hanja-family-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Tìm 국, Quốc hoặc 국제…" /></label> */}
        {/* <div>{topics.map((item) => <button type="button" className={topic === item ? "active" : ""} aria-pressed={topic === item} onClick={() => setTopic(item)} key={item}>{item}</button>)}</div> */}
      </section>

      <div className="hanja-workspace">
        <section className="hanja-family-list" aria-label="Chọn họ từ Hán–Hàn">
          <header>
            <span><Layers3 aria-hidden="true" /></span>
            <div>
              <small>GIÁO TRÌNH</small>
              <strong>{visibleFamilies.length} họ từ</strong>
            </div>
            <div className="hanja-progress" aria-label={`Đã hoàn thành ${percentage}%`}>
              <i><b style={{ width: `${percentage}%` }} /></i>
            </div>
          </header>
          {visibleFamilies.length ? visibleFamilies.map((family) => (
            <button type="button" aria-pressed={selected.id === family.id} className={selected.id === family.id ? "active" : ""} onClick={() => chooseFamily(family.id)} key={family.id}>
              <span className="hanja-character">{family.syllable}</span>
              <span>
                <strong>{family.sinoReadings.join(" · ")}</strong>
                <em>{(compoundsByFamily.get(family.id) ?? []).slice(0, 4).map((word) => word.korean).join(" · ")}</em>
              </span>
              {completed.includes(family.id) ? <Check className="hanja-complete-mark" aria-label="Đã học" /> : <ChevronRight aria-hidden="true" />}
            </button>
          )) : <div className="hanja-empty"><BookMarked aria-hidden="true" /><strong>Chưa tìm thấy họ từ</strong><span>Hãy thử một chữ hoặc chủ đề khác.</span></div>}
        </section>

        <aside className="hanja-study-card" aria-live="polite">
          <header>
            <div className="hanja-study-symbol"><span>{selected.syllable}</span><small>{selected.sinoReadings.join(" · ")}</small></div>
            <div>
              <p>BÀI {String(hanjaFamilies.findIndex((family) => family.id === selected.id) + 1).padStart(2, "0")}</p>
              <h2>{selected.syllable} <i>/</i> {selected.sinoReadings.join(", ")}</h2>
              <span>Quan sát cách gốc âm này xuất hiện trong từng từ ghép.</span>
            </div>
          </header>

          <section className="hanja-word-section" aria-labelledby="hanja-word-family-title">
            <header>
              <div>
                <small>HỌ TỪ</small>
                <h3 id="hanja-word-family-title">Nhìn gốc trong từ ghép</h3>
              </div>
              <span>{compounds.length.toLocaleString("vi-VN")} từ</span>
            </header>
            <div className="hanja-word-family">
              {compounds.map((word, index) => (
                <article key={`${word.korean}-${index}`}>
                  <small>{String(index + 1).padStart(2, "0")}</small>
                  <div>
                    <KoreanWithRoot korean={word.korean} syllable={selected.syllable} />
                    <span className="hanja-word-reading">{word.sinoReading}</span>
                  </div>
                  {word.meaning ? <p>{word.meaning}</p> : null}
                </article>
              ))}
            </div>
          </section>

          {/* <div className="hanja-example"><small>ĐẶT VÀO NGỮ CẢNH</small><strong>{selected.example.korean}</strong><span>{selected.example.vietnamese}</span></div> */}

          {/* <section className="hanja-quick-quiz" aria-labelledby="hanja-quiz-title">
            <header><div><small>KIỂM TRA NHANH</small><h3 id="hanja-quiz-title">{formatHanjaPrompt(question.word)}</h3></div>{answer && <button type="button" onClick={() => setAnswer(null)} aria-label="Làm lại câu hỏi"><RotateCcw aria-hidden="true" /></button>}</header>
            <div>{question.options.map((option) => {
              const state = answer ? option === question.answer ? "correct" : option === answer ? "wrong" : "" : "";
              return <button type="button" disabled={Boolean(answer)} className={state} onClick={() => setAnswer(option)} key={option}>{option}</button>;
            })}</div>
            {answer && <p className={answer === question.answer ? "is-correct" : "is-wrong"}>{answer === question.answer ? `Chính xác! Âm Hán–Việt là “${question.sinoReading}”.` : `Chưa đúng. Đáp án là “${question.answer}”; âm Hán–Việt là “${question.sinoReading}”.`}</p>}
          </section> */}

          <div className="hanja-study-actions">
            <button className={completed.includes(selected.id) ? "hanja-complete-button completed" : "hanja-complete-button"} type="button" onClick={toggleCompleted}>
              <Check aria-hidden="true" />{completed.includes(selected.id) ? "Đã học" : "Đánh dấu đã học"}
            </button>
            <button className="hanja-next-button" type="button" onClick={chooseNextFamily}>Bài tiếp theo <ArrowRight aria-hidden="true" /></button>
          </div>
        </aside>
      </div>

      <p className="hanja-library-cta">
        <Link href={studyHanjaLibraryHref()}>
          <LibraryBig aria-hidden="true" /> Mở thư viện Hán–Hàn
        </Link>
      </p>
    </>
  );
}
