'use client';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Bookmark, BookOpen, Check, CheckCheck, List, SlidersHorizontal, X } from 'lucide-react';
import { AccountMenu } from '@/components/account-menu';
import { LoginGate } from '@/components/login-gate';
import type { ReadingGloss } from '@/lib/stories/gloss';
import type { Story } from '@/lib/stories/model';
import { useReadingProgress } from './use-reading-progress';
import './reader.css';

type Mode = 'both' | 'tap' | 'ko';
export function StoryReader({ story, glosses }: { story: Story; glosses: ReadingGloss[] }) {
  const { progress, ready, busy, signedIn, notice, update, reload } = useReadingProgress(story);
  const [chapterIndex, setChapterIndex] = useState(0);
  const [mode, setMode] = useState<Mode>('both');
  const [fontSize, setFontSize] = useState(21);
  const [opened, setOpened] = useState<string[]>([]);
  const [selectedWord, setSelectedWord] = useState<ReadingGloss | null>(null);
  const [tab, setTab] = useState<'read' | 'words' | 'quiz'>('read');
  const [showLogin, setShowLogin] = useState(false);
  const [reviewWord, setReviewWord] = useState(0);
  const [reveal, setReveal] = useState(false);
  const resumed = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const wordDialog = useRef<HTMLDialogElement>(null);
  const contentsDialog = useRef<HTMLDialogElement>(null);
  const settingsDialog = useRef<HTMLDialogElement>(null);
  const chapter = story.chapters[chapterIndex];
  const savedWords = story.words.filter(w => progress.savedWordIds.includes(w.id));
  const activeWord = savedWords[reviewWord % (savedWords.length || 1)];

  useEffect(() => {
    if (!ready) { resumed.current = false; return; }
    if (resumed.current) return;
    resumed.current = true;
    const index = story.chapters.findIndex(c => c.id === progress.chapterId);
    if (index >= 0) setChapterIndex(index);
    if (progress.paragraphId) requestAnimationFrame(() => document.getElementById(progress.paragraphId)?.scrollIntoView({ block: 'center' }));
  }, [ready, progress.chapterId, progress.paragraphId, story]);

  async function moveChapter(index: number) {
    if (index < 0 || index >= story.chapters.length) return;
    contentsDialog.current?.close();
    setChapterIndex(index); setOpened([]); setTab('read');
    requestAnimationFrame(() => heading.current?.scrollIntoView({ block: 'start' }));
    if (ready) await update({ type: 'position', chapterId: story.chapters[index].id, paragraphId: story.chapters[index].paragraphs[0].id });
  }
  const matcher = useMemo(() => {
    const ordered = [...glosses].sort((a, b) => b.form.length - a.form.length || Number(Boolean(b.wordId)) - Number(Boolean(a.wordId)));
    const unique = ordered.filter((item, index) => ordered.findIndex(other => other.form === item.form) === index);
    if (!unique.length) return null;
    return {
      pattern: new RegExp(`(${unique.map(item => item.form.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'g'),
      byForm: new Map(unique.map(item => [item.form, item])),
    };
  }, [glosses]);
  function showWord(word: ReadingGloss) { setSelectedWord(word); wordDialog.current?.showModal(); }
  function highlighted(text: string) {
    if (!matcher) return text;
    matcher.pattern.lastIndex = 0;
    return text.split(matcher.pattern).map((part, index) => {
      const match = matcher.byForm.get(part);
      return match ? <button type="button" className="story-word" key={index} onClick={() => showWord(match)} aria-label={`Xem từ gốc và nghĩa của ${match.headword}`}>{part}</button> : part;
    });
  }
  return <div className="story-theme story-reader">
    <header className="story-topbar">
      <Link className="story-back-link" href="/study/stories" aria-label="Thư viện truyện"><ArrowLeft size={17} /> <span>Thư viện</span></Link>
      <Link className="story-brand" href="/study/stories" aria-label="TOPIK · Đọc truyện">TOPIK <span>이야기</span></Link>
      <div className="story-topbar-account"><AccountMenu /></div>
    </header>
    <div className="story-reader-tools">
      <div className="story-reader-tools-inner">
        <button className="story-tool-button" aria-label="Mục lục" aria-haspopup="dialog" onClick={() => contentsDialog.current?.showModal()}><List size={18} /><span>Mục lục</span></button>
        <nav className="story-tabs" aria-label="Công cụ đọc">
          <button aria-pressed={tab === 'read'} onClick={() => setTab('read')}><BookOpen size={16} /><span>Đọc truyện</span></button>
          <button aria-pressed={tab === 'words'} onClick={() => setTab('words')}><Bookmark size={16} /><span>Từ đã lưu</span><small>{savedWords.length}</small></button>
          <button aria-pressed={tab === 'quiz'} onClick={() => setTab('quiz')}><CheckCheck size={16} /><span>Đọc hiểu</span></button>
        </nav>
        <button className="story-tool-button" aria-label="Tùy chỉnh" aria-haspopup="dialog" onClick={() => settingsDialog.current?.showModal()}><SlidersHorizontal size={17} /><span>Tùy chỉnh</span></button>
      </div>
    </div>
    <div className="story-reader-grid">
      <main className="story-reading-pane">
        {notice && <div className="story-alert" role="alert">{notice}{!ready && <button onClick={reload}>Thử tải lại</button>}</div>}
        {showLogin && !signedIn && <div className="story-login"><button onClick={() => setShowLogin(false)}>Đóng đăng nhập</button><LoginGate notice="Lưu hành trình đọc của bạn" detail="Đăng nhập để lưu tiến độ và từ vựng trên các thiết bị. Bản đọc khách được giữ riêng trên trình duyệt."><p>Đã đăng nhập.</p></LoginGate></div>}
        {tab === 'read' && <>
          <header className="story-chapter-heading">
            <p className="story-eyebrow">{story.subtitle}</p>
            <p className="story-running-title">{story.title}</p>
            <div className="story-chapter-label"><span />Chặng {String(chapterIndex + 1).padStart(2, '0')}<span /></div>
            <h1 ref={heading}>{chapter.title}</h1>
            <p className="story-reading-hint">{mode === 'both' ? 'Tiếng Hàn & tiếng Việt' : mode === 'tap' ? 'Mở bản dịch khi bạn cần' : 'Đọc bằng tiếng Hàn'}<span>·</span>Chạm từ gạch chân để xem từ gốc và nghĩa</p>
          </header>
          {chapterIndex === 0 && <details className="story-intro"><summary>Lời giới thiệu của người kể</summary>{story.introduction.map(p => <div key={p.id}><p lang="ko">{highlighted(p.ko)}</p><p className="story-muted">{p.vi}</p></div>)}</details>}
          <div className="story-passages" data-mode={mode}>{chapter.paragraphs.map((p, i) => <article id={p.id} className={`story-paragraph ${progress.paragraphId === p.id ? 'is-bookmarked' : ''}`} key={p.id}>
            <div className="story-paragraph-meta">
              <span className="story-paragraph-number" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              <button disabled={!ready || busy} onClick={() => void update({ type: 'position', chapterId: chapter.id, paragraphId: p.id })} aria-label={`Đánh dấu đọc tiếp từ đoạn ${i + 1}`} aria-pressed={progress.paragraphId === p.id}>
                <Bookmark size={16} fill={progress.paragraphId === p.id ? 'currentColor' : 'none'} />
              </button>
            </div>
            <p className="story-korean" lang="ko" style={{ fontSize }}>{highlighted(p.ko)}</p>
            {mode === 'tap' && <button className="story-translation-toggle" aria-expanded={opened.includes(p.id)} onClick={() => setOpened(ids => ids.includes(p.id) ? ids.filter(id => id !== p.id) : [...ids, p.id])}>{opened.includes(p.id) ? '− Ẩn bản dịch' : '+ Xem bản dịch'}</button>}
            {(mode === 'both' || mode === 'tap' && opened.includes(p.id)) && <p className="story-vietnamese">{p.vi}</p>}
          </article>)}</div>
          <footer className="story-chapter-footer">
            <span className="story-end-ornament" aria-hidden="true">✦</span>
            <p className="story-eyebrow">HẾT CHẶNG {String(chapterIndex + 1).padStart(2, '0')}</p>
            <p className="story-end-caption">Một chút mỗi ngày, một câu chuyện thật dài.</p>
            <button disabled={!ready || busy || progress.completedChapters.includes(chapter.id)} className="story-complete-button" onClick={() => void update({ type: 'complete', chapterId: chapter.id })}>
              <Check size={17} /> {progress.completedChapters.includes(chapter.id) ? 'Đã hoàn thành chặng' : 'Đánh dấu đã đọc chặng này'}
            </button>
            <div className="story-chapter-navigation">
              <button disabled={chapterIndex === 0 || busy} onClick={() => void moveChapter(chapterIndex - 1)}><ArrowLeft size={17} /> Chặng trước</button>
              <span>{String(chapterIndex + 1).padStart(2, '0')} / {story.chapters.length}</span>
              {chapterIndex < story.chapters.length - 1 ? <button className="story-primary" disabled={busy} onClick={() => void moveChapter(chapterIndex + 1)}>Chặng tiếp <ArrowRight size={17} /></button> : <button className="story-primary" onClick={() => setTab('words')}>Ôn từ đã lưu <ArrowRight size={17} /></button>}
            </div>
          </footer>
        </>}
        {tab === 'words' && <section><p className="story-eyebrow">SỔ TAY TỪ VỰNG</p><h1>Từ trong câu chuyện</h1><p className="story-muted">Lưu từ khi đọc. Ôn lại nghĩa và tìm về câu gốc.</p>{!savedWords.length ? <div className="story-empty"><Bookmark size={32} /><h2>Chưa có từ nào được lưu</h2><p>Chạm từ gạch chân trong truyện, rồi chọn “Lưu từ”.</p><button onClick={() => setTab('read')}>Quay lại đọc truyện</button></div> : <><div className="story-review"><p className="story-eyebrow">THẺ ÔN TẬP · {reviewWord % savedWords.length + 1}/{savedWords.length}</p><h2 lang="ko">{activeWord.term}</h2><p>{reveal ? activeWord.meaning : 'Bạn còn nhớ nghĩa của từ này không?'}</p><button onClick={() => setReveal(v => !v)}>{reveal ? 'Ẩn nghĩa' : 'Xem nghĩa'}</button><button onClick={() => { setReviewWord(n => n + 1); setReveal(false); }}>Từ tiếp →</button></div>{savedWords.map(word => { const c = story.chapters.find(c => c.paragraphs.some(p => word.forms.some(form => p.ko.includes(form)))); const p = c?.paragraphs.find(p => word.forms.some(form => p.ko.includes(form))); return <article className="story-saved-word" key={word.id}><h2 lang="ko">{word.term}</h2><p>{word.meaning}</p><p className="story-muted">{word.note}</p>{p && <blockquote lang="ko">{p.ko}</blockquote>}<div>{c && <button onClick={() => void moveChapter(story.chapters.indexOf(c))}>Về chặng chứa từ</button>}<button disabled={!ready || busy} onClick={() => void update({ type: 'word', wordId: word.id, saved: false })}>Bỏ lưu</button></div></article>; })}</>}</section>}
        {tab === 'quiz' && <section><p className="story-eyebrow">ĐỌC HIỂU · CHẶNG 01</p><h1>Bạn nhớ điều gì?</h1><p className="story-muted">Ba câu hỏi về phần mở đầu. Đáp án được lưu cùng hành trình đọc.</p>{story.questions.map((question, index) => { const answer = progress.quizAnswers[String(index)]; return <article className="story-question" key={question.question}><h2>{index + 1}. {question.question}</h2><div>{question.options.map((option, i) => <button key={option} aria-pressed={answer === i} disabled={!ready || busy} onClick={() => void update({ type: 'quiz', question: index, answer: i })}>{String.fromCharCode(65 + i)}. {option}</button>)}</div>{answer !== undefined && <p role="status" className="story-feedback">{answer === question.correct ? '✓ Chính xác. ' : 'Chưa đúng. '}{question.explanation}</p>}</article>; })}<button onClick={() => void moveChapter(0)}>Đọc lại phần mở đầu</button></section>}
        <footer className="story-reader-colophon">
          <p className="story-source">{story.source}</p>
          <p className="story-save-state" aria-live="polite">{busy ? 'Đang lưu…' : ready ? signedIn ? 'Tiến độ được đồng bộ với tài khoản' : 'Tiến độ được lưu trên trình duyệt này' : 'Đang tải tiến độ…'}</p>
          {!signedIn && <button className="story-login-link" onClick={() => { setShowLogin(v => !v); window.scrollTo({ top: 0, behavior: 'instant' }); }}>Đăng nhập để đồng bộ</button>}
        </footer>
      </main>
    </div>
    <dialog ref={contentsDialog} className="story-dialog story-contents-dialog" aria-labelledby="story-contents-title" onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
      <div className="story-dialog-header"><span className="story-eyebrow">TRANG SÁCH CỦA BẠN</span><form method="dialog"><button aria-label="Đóng mục lục"><X size={19} /></button></form></div>
      <h2 id="story-contents-title">Mục lục</h2>
      <p className="story-dialog-subtitle">{story.title}</p>
      <div className="story-progress" role="progressbar" aria-label="Chặng đã đọc" aria-valuenow={progress.completedChapters.length} aria-valuemin={0} aria-valuemax={story.chapters.length}><span style={{ width: `${progress.completedChapters.length / story.chapters.length * 100}%` }} /></div>
      <p className="story-meta">{progress.completedChapters.length}/{story.chapters.length} chặng đã đọc</p>
      <nav className="story-contents" aria-label="Mục lục truyện">
        {story.chapters.map((c, i) => <button key={c.id} aria-current={chapterIndex === i ? 'page' : undefined} disabled={busy} onClick={() => void moveChapter(i)}><span className="story-contents-number">{String(i + 1).padStart(2, '0')}</span><span>{c.title}</span>{progress.completedChapters.includes(c.id) ? <Check size={16} aria-label="Đã đọc" /> : chapterIndex === i ? <BookOpen size={16} aria-label="Đang đọc" /> : null}</button>)}
      </nav>
    </dialog>
    <dialog ref={settingsDialog} className="story-dialog story-settings-dialog" aria-labelledby="story-settings-title" onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
      <div className="story-dialog-header"><span className="story-eyebrow">DÀNH CHO NHỊP ĐỌC CỦA BẠN</span><form method="dialog"><button aria-label="Đóng tùy chỉnh"><X size={19} /></button></form></div>
      <h2 id="story-settings-title">Tùy chỉnh trang sách</h2>
      <label className="story-setting-field">Chế độ đọc<select value={mode} onChange={e => setMode(e.target.value as Mode)}><option value="both">Song ngữ Hàn–Việt</option><option value="tap">Chạm để mở dịch</option><option value="ko">Chỉ tiếng Hàn</option></select></label>
      <label className="story-setting-field">Cỡ chữ tiếng Hàn<select value={fontSize} onChange={e => setFontSize(Number(e.target.value))}><option value={19}>Nhỏ</option><option value={21}>Vừa</option><option value={25}>Lớn</option></select></label>
      <div className="story-type-preview"><p lang="ko" style={{ fontSize }}>이야기는 이렇습니다.</p><span>Câu chuyện bắt đầu như thế này.</span></div>
      <form method="dialog"><button className="story-primary">Tiếp tục đọc</button></form>
    </dialog>
    <dialog className="story-word-dialog" ref={wordDialog} aria-labelledby="story-word-title" onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
      <form method="dialog"><button aria-label="Đóng giải nghĩa"><X size={20} /></button></form>
      {selectedWord && <>
        <p className="story-eyebrow">TỪ GỐC</p>
        <h2 id="story-word-title" lang="ko">{selectedWord.headword}</h2>
        {selectedWord.form !== selectedWord.headword && <p className="story-muted" lang="ko">Trong câu: {selectedWord.form}</p>}
        <p className="story-eyebrow">NGHĨA</p>
        <p className="story-gloss-meaning">{selectedWord.meaning}</p>
        {selectedWord.note && <p className="story-muted">{selectedWord.note}</p>}
        {selectedWord.wordId && <button className="story-primary" disabled={!ready || busy} onClick={() => { const wordId = selectedWord.wordId; if (!wordId) return; void update({ type: 'word', wordId, saved: !progress.savedWordIds.includes(wordId) }); }}><Bookmark size={17} />{progress.savedWordIds.includes(selectedWord.wordId) ? 'Đã lưu · Bỏ lưu' : 'Lưu từ'}</button>}
        {selectedWord.wordId && <p className="story-meta" aria-live="polite">{notice || (signedIn ? 'Đồng bộ với tài khoản' : 'Lưu trên trình duyệt này')}</p>}
      </>}
    </dialog>
  </div>;
}
