"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { onAuthStateChanged } from "firebase/auth";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Brain, Check, ChevronLeft, ChevronRight, Quote, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { FlashcardExample, FlashcardKind, GrammarFlashcard, VocabularyFlashcard } from "./flashcard-data";
import { getFirebaseAuth } from "@/lib/firebase";
import {
  createRememberedTermEvent,
  enqueueRememberedTermEvent,
  flushRememberedTermEvents,
  type RememberedFlashcardScope,
} from "@/lib/remembered-term-event";
import { clearRememberedScope, readRememberedScope, writeRememberedTerm } from "../remembered-terms";

function highlightText(sentence: string, highlight: string): ReactNode {
  const index = sentence.indexOf(highlight);
  if (index < 0) return sentence;
  return <>{sentence.slice(0, index)}<mark>{highlight}</mark>{sentence.slice(index + highlight.length)}</>;
}

const flashcardLabels: Record<FlashcardKind, {
  sessionLabel: string;
  frontBadge: string;
  backBadge: string;
  mastered: string;
  masteredCount: string;
  empty: string;
  note: string;
  flipBack: string;
}> = {
  vocabulary: {
    sessionLabel: "Học từ vựng bằng flashcard",
    frontBadge: "TỪ VỰNG TOPIK",
    backBadge: "NGHĨA TIẾNG VIỆT",
    mastered: "Đã nhớ từ này",
    masteredCount: "từ",
    empty: "Chưa có từ vựng để tạo flashcard.",
    note: "Nhìn từ và tự đoán nghĩa trước khi lật thẻ. Vuốt trái/phải để sang thẻ khác.",
    flipBack: "Chạm để xem lại từ",
  },
  grammar: {
    sessionLabel: "Học ngữ pháp bằng flashcard",
    frontBadge: "MẪU NGỮ PHÁP TOPIK",
    backBadge: "Nghĩa tiếng Việt",
    mastered: "Đã nhớ mẫu này",
    masteredCount: "mẫu",
    empty: "Chưa có mẫu ngữ pháp để tạo flashcard.",
    note: "Nhìn mẫu và tự nhớ nghĩa trước khi lật. Đọc 1–2 câu ví dụ để thấy cách dùng trong đề thi.",
    flipBack: "Chạm để xem lại mẫu",
  },
};

type FlashcardSessionProps =
  | { kind: "vocabulary"; cards: VocabularyFlashcard[] }
  | { kind: "grammar"; cards: GrammarFlashcard[] };

function ExampleList({
  examples,
  term,
}: {
  examples: FlashcardExample[];
  term: string;
}) {
  if (!examples.length) return null;

  return (
    <span className="flashcard-examples">
      {examples.map((example, exampleIndex) => (
        <span className="flashcard-example" key={`${example.korean}-${exampleIndex}`}>
          <Quote aria-hidden="true" />
          <span>
            <b>{examples.length > 1 ? `CÂU VÍ DỤ ${exampleIndex + 1}` : "CÂU VÍ DỤ"}</b>
            <span lang="ko">{highlightText(example.korean, example.highlight ?? term)}</span>
            <span className="flashcard-example-vi">{example.vietnamese}</span>
          </span>
        </span>
      ))}
    </span>
  );
}

function FlipCard({
  revealed,
  tall,
  reduceMotion,
  onToggle,
  onSwipe,
  front,
  back,
}: {
  revealed: boolean;
  tall: boolean;
  reduceMotion: boolean;
  onToggle: () => void;
  onSwipe: (direction: -1 | 1) => void;
  front: ReactNode;
  back: ReactNode;
}) {
  const ignoreClick = useRef(false);
  const faceClass = "flashcard-face absolute inset-0 flex flex-col items-center justify-center rounded-[22px] border border-[#dce5f0] bg-white px-10 py-8 shadow-[0_18px_48px_rgb(17_35_61/10%)] backface-hidden before:absolute before:inset-x-0 before:top-0 before:h-1.75 before:rounded-t-[22px] before:bg-(--flashcard-yellow) before:content-[''] max-[600px]:px-5 max-[600px]:py-7";

  return (
    <motion.div
      className="touch-pan-y"
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.16}
      dragMomentum={false}
      onDragEnd={(_, info) => {
        if (info.offset.x <= -72) {
          ignoreClick.current = true;
          onSwipe(1);
          return;
        }
        if (info.offset.x >= 72) {
          ignoreClick.current = true;
          onSwipe(-1);
        }
      }}
    >
      <button
        aria-label="Lật thẻ để xem nghĩa"
        aria-pressed={revealed}
        className={cn(
          "block w-full cursor-pointer border-0 bg-transparent p-0 font-[inherit] [perspective:1200px]",
          "focus-visible:rounded-[22px] focus-visible:outline-4 focus-visible:outline-solid focus-visible:outline-offset-[5px] focus-visible:outline-[color-mix(in_srgb,var(--flashcard-blue)_28%,transparent)]",
          tall ? "h-120" : "h-105",
        )}
        onClick={() => {
          if (ignoreClick.current) {
            ignoreClick.current = false;
            return;
          }
          onToggle();
        }}
        type="button"
      >
        <motion.div
          animate={{ rotateY: revealed ? 180 : 0 }}
          className="relative h-full w-full transform-3d"
          initial={false}
          transition={{
            duration: reduceMotion ? 0 : 0.45,
            ease: [0.2, 0.75, 0.25, 1],
          }}
        >
          <div className={cn(faceClass, "overflow-hidden")}>
            {front}
          </div>
          <div className={cn(faceClass, "overflow-auto transform-[rotateY(180deg)]")}>
            {back}
          </div>
        </motion.div>
      </button>
    </motion.div>
  );
}

export function FlashcardSession({ kind, cards }: FlashcardSessionProps) {
  const rememberedScope: RememberedFlashcardScope = kind === "grammar" ? "flashcards-grammar" : "flashcards-vocabulary";
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [mastered, setMastered] = useState<Set<string>>(() => new Set());
  const [uid, setUid] = useState<string | null>(null);
  const reduceMotion = useReducedMotion() ?? false;
  const labels = flashcardLabels[kind];
  const remaining = cards.filter((item) => !mastered.has(item.term));
  const card = remaining[index] ?? remaining[0];

  useEffect(() => {
    setMastered(new Set(readRememberedScope(rememberedScope, window.localStorage)));
    setIndex(0);
    setRevealed(false);
  }, [rememberedScope]);

  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) return;
    return onAuthStateChanged(auth, (user) => {
      setUid(user?.uid ?? null);
      if (user) void flushRememberedTermEvents(user.uid, window.localStorage);
    });
  }, []);

  if (!cards.length) {
    return <p className="flashcard-empty" role="status">{labels.empty}</p>;
  }

  if (!card) {
    return (
      <p className="flashcard-empty" role="status">
        Đã nhớ hết {cards.length} {labels.masteredCount}.
        <Button
          className="is-mastered mt-4 h-11 gap-2 rounded-[9px] border-0 bg-[#62d6b8] px-4 font-black text-[#102c36] hover:bg-[#62d6b8]/90"
          onClick={() => {
            clearRememberedScope(rememberedScope, window.localStorage);
            setMastered(new Set());
            setIndex(0);
            setRevealed(false);
          }}
          type="button"
        >
          <RotateCcw aria-hidden="true" /> Học lại từ đầu
        </Button>
      </p>
    );
  }

  const goTo = (nextIndex: number) => {
    setIndex(Math.max(0, Math.min(nextIndex, remaining.length - 1)));
    setRevealed(false);
  };

  const markMastered = () => {
    const next = new Set(writeRememberedTerm(rememberedScope, card.term, window.localStorage));
    setMastered(next);
    setRevealed(false);
    const leftover = remaining.filter((item) => item.term !== card.term);
    setIndex((current) => Math.min(current, Math.max(leftover.length - 1, 0)));
    const event = createRememberedTermEvent(rememberedScope, card.term);
    if (!event) return;
    enqueueRememberedTermEvent(event, window.localStorage);
    if (uid) void flushRememberedTermEvents(uid, window.localStorage);
  };

  const tall = kind === "grammar" && card.examples.length > 1;

  return (
    <section aria-label={labels.sessionLabel} className="flashcard-session">
      <header className="flashcard-progress">
        <div>
          <span>TIẾN ĐỘ BỘ THẺ</span>
          <strong>{index + 1} / {remaining.length}</strong>
        </div>
        <div aria-hidden="true" className="flashcard-progress-track">
          <motion.b
            animate={{ width: `${(mastered.size / cards.length) * 100}%` }}
            initial={false}
            transition={{ duration: reduceMotion ? 0 : 0.24, ease: "easeOut" }}
          />
        </div>
        <p><Check aria-hidden="true" /> Đã nhớ {mastered.size}/{cards.length} {labels.masteredCount}</p>
      </header>

      <AnimatePresence mode="wait">
        <motion.div
          animate={{ opacity: 1, x: 0 }}
          exit={reduceMotion ? undefined : { opacity: 0, x: -24 }}
          initial={reduceMotion ? false : { opacity: 0, x: 24 }}
          key={card.term}
          transition={{ duration: reduceMotion ? 0 : 0.22, ease: [0.2, 0.75, 0.25, 1] }}
        >
          <FlipCard
            back={(
              <>
                <small className="text-[10px] font-black tracking-widest text-[#7b899c]">{labels.backBadge.toUpperCase()}</small>
                <strong className={cn(
                  "text-center font-extrabold leading-tight text-(--flashcard-navy)",
                  tall ? "my-4 text-[clamp(1.5rem,5vw,2.125rem)]" : "my-8 text-[clamp(1.75rem,6vw,2.625rem)]",
                )}>
                  {card.meaning}
                </strong>
                {kind === "grammar" ? <ExampleList examples={card.examples} term={card.term} /> : null}
                <em className="mt-6 flex items-center gap-1.5 text-xs not-italic font-bold text-[#7a8798]">
                  <RotateCcw aria-hidden="true" className="size-3.75" /> {labels.flipBack}
                </em>
              </>
            )}
            front={(
              <>
                <small className="text-[10px] font-black tracking-widest text-[#7b899c]">
                  {labels.frontBadge} · XUẤT HIỆN {card.count} LẦN
                </small>
                <strong
                  className={cn(
                    "my-8 font-extrabold tracking-tight text-(--flashcard-navy)",
                    kind === "grammar"
                      ? "text-center text-[clamp(1.75rem,5vw,2.75rem)] leading-tight"
                      : "text-[clamp(3.375rem,10vw,5.25rem)]",
                  )}
                  lang="ko"
                >
                  {card.term}
                </strong>
                <em className="flex items-center gap-1.5 text-xs not-italic font-bold text-[#7a8798]">
                  <RotateCcw aria-hidden="true" className="size-3.75" /> Chạm để xem nghĩa
                </em>
              </>
            )}
            onSwipe={(direction) => goTo(index + direction)}
            onToggle={() => setRevealed((current) => !current)}
            reduceMotion={reduceMotion}
            revealed={revealed}
            tall={tall}
          />
        </motion.div>
      </AnimatePresence>

      <div className="mt-4.5 grid grid-cols-2 gap-2.5 sm:grid-cols-[1fr_1.25fr_1fr]">
        <Button
          className="h-12 gap-1.5 rounded-[11px] border-[#d7e0eb] bg-white text-xs font-extrabold text-[#42536a] hover:border-[#aec5ed] hover:bg-white hover:text-(--flashcard-blue) max-sm:order-2"
          disabled={index === 0}
          onClick={() => goTo(index - 1)}
          type="button"
          variant="outline"
        >
          <ChevronLeft aria-hidden="true" /> Thẻ trước
        </Button>
        <Button
          className="h-12 gap-1.5 rounded-[11px] border-(--flashcard-blue) bg-(--flashcard-blue) text-xs font-extrabold text-white hover:bg-(--flashcard-blue)/90 hover:text-white max-sm:order-1 max-sm:col-span-2"
          onClick={markMastered}
          type="button"
        >
          <Brain aria-hidden="true" /> {labels.mastered}
        </Button>
        <Button
          className="h-12 gap-1.5 rounded-[11px] border-[#d7e0eb] bg-white text-xs font-extrabold text-[#42536a] hover:border-[#aec5ed] hover:bg-white hover:text-(--flashcard-blue) max-sm:order-3"
          disabled={index === remaining.length - 1}
          onClick={() => goTo(index + 1)}
          type="button"
          variant="outline"
        >
          Thẻ sau <ChevronRight aria-hidden="true" />
        </Button>
      </div>
      <p className="flashcard-study-note">{labels.note}</p>
    </section>
  );
}
