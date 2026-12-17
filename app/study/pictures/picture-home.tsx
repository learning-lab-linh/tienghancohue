"use client";

/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import { useMemo, useState } from "react";
import type { PictureCategory, PictureLesson, PictureLevel } from "./model";
import { readPictureProgress } from "./picture-progress";

export function PictureHome({ lessons }: { lessons: PictureLesson[] }) {
  const [category, setCategory] = useState<PictureCategory | "ALL">("ALL");
  const [level, setLevel] = useState<PictureLevel | "ALL">("ALL");
  const categories = useMemo(() => [...new Set(lessons.map((lesson) => lesson.category))], [lessons]);
  const filtered = lessons.filter((lesson) => (category === "ALL" || lesson.category === category) && (level === "ALL" || lesson.level === level));
  return <section className="picture-content catalog-content">
    <header className="picture-intro"><div><p className="picture-eyebrow">TOPIK LEARN · PICTURE LAB</p><h2>Nhìn một bức ảnh, nói được nhiều hơn</h2><p>Mỗi bài chỉ 7–10 phút: quan sát, học từ, dùng ngữ pháp, sắp xếp câu và tự viết.</p></div><div className="picture-intro-stat"><strong>{lessons.length}</strong><span>bài học đã biên tập</span></div></header>
    <div className="picture-filters" aria-label="Lọc bài học"><label>Chủ đề<select value={category} onChange={(event) => setCategory(event.target.value as PictureCategory | "ALL")}><option value="ALL">Tất cả</option>{categories.map((item) => <option key={item} value={item}>{item}</option>)}</select></label><label>Trình độ<select value={level} onChange={(event) => setLevel(event.target.value === "ALL" ? "ALL" : Number(event.target.value) as PictureLevel)}><option value="ALL">Tất cả</option>{[1, 2, 3, 4, 5, 6].map((item) => <option key={item} value={item}>TOPIK {item}</option>)}</select></label></div>
    <div className="picture-card-grid">{filtered.map((lesson) => <PictureCard lesson={lesson} key={lesson.id} />)}</div>
    {!filtered.length ? <p className="picture-empty">Chưa có bài phù hợp với bộ lọc này.</p> : null}
  </section>;
}

function PictureCard({ lesson }: { lesson: PictureLesson }) {
  const progress = typeof window === "undefined" ? null : readPictureProgress(lesson.id);
  const complete = progress?.status === "COMPLETED";
  return <article className="picture-card"><Link href={`/study/pictures/${lesson.id}`}><img src={lesson.image} alt={lesson.imageAlt} /><div className="picture-card-body"><div className="picture-card-meta"><span>{lesson.category}</span><span>TOPIK {lesson.level}</span><span>{lesson.estimatedMinutes} phút</span></div><h3>{lesson.title}</h3><p>{lesson.subtitle}</p><span className="picture-card-cta">{complete ? "Ôn lại bài" : progress ? "Học tiếp" : "Bắt đầu học"} <span aria-hidden="true">→</span></span></div></Link></article>;
}
