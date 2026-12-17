import { readFile } from "node:fs/promises";
import path from "node:path";
import { notFound } from "next/navigation";
import { ShadowingPlayer } from "../shadowing-player";
import type { Lesson } from "../lesson-catalog";

export const dynamic = "force-dynamic";

export default async function ShadowingPreview({ searchParams }: { searchParams: Promise<{ lesson?: string; version?: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const { lesson = "", version = "" } = await searchParams;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(lesson) || !/^[a-f0-9]{16}$/.test(version)) notFound();
  const directory = path.join(process.cwd(), "tmp-shadowing/pipeline", lesson, version);
  let draft: { duration: number; sentences: Lesson["sentences"]; wordTimes: Lesson["wordTimes"] };
  let alignment: { matches: { index: number; status: string; similarity?: number; drift?: number; lowConfidence?: boolean; confidence?: number | null; sonioxText?: string }[] };
  let report: { passed: boolean; summary: Record<string, number>; review: { index?: number; code: string; at?: number; text?: string }[] };
  try {
    draft = JSON.parse(await readFile(path.join(directory, "draft.json"), "utf8"));
    alignment = JSON.parse(await readFile(path.join(directory, "alignment.json"), "utf8"));
    report = JSON.parse(await readFile(path.join(directory, "qa-report.json"), "utf8"));
  } catch { notFound(); }
  const media = `/api/shadowing-preview/media?lesson=${lesson}&version=${version}`;
  const item: Lesson = {
    id: lesson, title: lesson, category: "film", filmId: lesson, filmTitle: lesson,
    source: media, sourceLabel: "Bản nháp local", duration: draft.duration, media, poster: "",
    timingNote: "Bản nháp local — chưa xuất bản", sentences: draft.sentences, wordTimes: draft.wordTimes,
  };
  const review = new Set(report.review.map((issue) => issue.index).filter((index): index is number => index != null));
  return <main style={{ padding: "1rem", maxWidth: 1100, margin: "auto" }}>
    <h1>Kiểm tra phụ đề · {lesson}</h1>
    <p>Phiên bản {version} · QA {report.passed ? "đạt" : "cần kiểm tra"} · {report.summary.sentences} câu · {report.summary.words} từ · {report.summary.reviewCount} mục review</p>
    <ShadowingPlayer lesson={item} previewMedia={media} />
    <section aria-label="Câu cần kiểm tra" style={{ marginTop: 32 }}>
      <h2>Câu cần kiểm tra</h2>
      <p>Chạm câu trong danh sách Shadowing để tua và nghe lại. Danh sách dưới đây đối chiếu mốc cũ với Soniox.</p>
      <div style={{ overflowX: "auto" }}><table><thead><tr><th>Câu</th><th>Thời gian</th><th>Trạng thái</th><th>Lời Hàn biên tập</th><th>Soniox</th><th>Độ khớp</th><th>Lệch cũ</th><th>Confidence</th></tr></thead><tbody>
        {alignment.matches.filter((match) => review.has(match.index)).map((match) => <tr key={match.index}>
          <td>{match.index + 1}</td><td>{draft.sentences[match.index]?.start.toFixed(2)}s</td><td>{match.status}</td>
          <td>{draft.sentences[match.index]?.korean}</td><td>{match.sonioxText ?? "—"}</td>
          <td>{match.similarity?.toFixed(2) ?? "—"}</td><td>{match.drift?.toFixed(2) ?? "—"}s</td><td>{match.confidence?.toFixed(2) ?? "—"}</td>
        </tr>)}
      </tbody></table></div>
      <ul>{report.review.filter((issue) => issue.index == null).map((issue, index) => <li key={index}>{issue.at?.toFixed(2) ?? "—"}s · {issue.code} · {issue.text ?? ""}</li>)}</ul>
    </section>
  </main>;
}
