"use client";

import Image from "next/image";
import { isImageSource } from "@/lib/questionModel";

function InlineText({ value }) {
  if (value == null) return null;
  if (typeof value === "string") return <>{value}</>;
  return <>{value.text ?? ""}</>;
}

export function safeMarkup(value) {
  return String(value ?? "")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/\son\w+\s*=\s*(["']).*?\1/gi, "")
    .replace(/javascript:/gi, "")
    .replace(/<(?!\/?(?:b|strong|u|em|i|span|br)\b)[^>]*>/gi, "");
}

function Block({ block }) {
  const type = block?.type || "paragraph";
  if (type === "image" && isImageSource(block.src || block.url)) {
    return <Image src={block.src || block.url} alt={block.alt || "Hình minh họa"} width={960} height={640} unoptimized className="mx-auto max-h-[28rem] w-auto max-w-full rounded-xl object-contain" />;
  }
  if (type === "table" && Array.isArray(block.rows)) {
    return <div className="overflow-x-auto"><table className="min-w-full border-collapse text-sm"><tbody>{block.rows.map((row, rowIndex) => <tr key={rowIndex}>{(Array.isArray(row) ? row : []).map((cell, cellIndex) => <td key={cellIndex} className="border border-slate-300 px-3 py-2 align-top"><InlineText value={cell} /></td>)}</tr>)}</tbody></table></div>;
  }
  const Tag = type === "heading" ? "h3" : type === "list" ? "li" : "p";
  return <Tag className={type === "heading" ? "font-semibold text-slate-900" : "whitespace-pre-wrap leading-7 text-slate-800"}>{block?.text ?? block?.value ?? ""}</Tag>;
}

function Passage({ passage }) {
  if (!passage) return null;
  if (Array.isArray(passage)) return <div className="space-y-2 rounded-2xl border border-slate-200 bg-slate-50 p-4">{passage.map((item, index) => <p key={index} className="whitespace-pre-wrap leading-7 text-slate-800" dangerouslySetInnerHTML={{ __html: safeMarkup(item) }} />)}</div>;
  if (typeof passage === "string") return <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 whitespace-pre-wrap leading-7 text-slate-800" dangerouslySetInnerHTML={{ __html: safeMarkup(passage) }} />;
  return <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">{(passage.blocks || []).map((block, index) => <Block block={block} key={index} />)}</div>;
}

export default function StructuredQuestionRenderer({ question }) {
  const blocks = Array.isArray(question.blocks) ? question.blocks : [];
  const hasStructuredContent = blocks.length > 0 || question.prompt || question.passage || question.table;
  return <div className="space-y-4">
    {question.instruction ? <p className="text-sm font-semibold text-slate-500">{question.instruction}</p> : null}
    {question.groupTitle ? <h2 className="text-base font-bold text-slate-900">{question.groupTitle}</h2> : null}
    <Passage passage={question.passage} />
    {question.prompt ? <p className="whitespace-pre-wrap text-lg font-semibold leading-8 text-slate-900" dangerouslySetInnerHTML={{ __html: safeMarkup(question.prompt) }} /> : null}
    {question.table ? <Block block={{ type: "table", rows: question.table.rows || question.table }} /> : null}
    {blocks.map((block, index) => <Block block={block} key={index} />)}
    {!hasStructuredContent && question.content && isImageSource(question.content) ? <Image src={question.content} alt={`Nội dung câu ${question.number}`} width={1200} height={900} unoptimized className="mx-auto max-h-[42rem] w-auto max-w-full cursor-zoom-in rounded-xl object-contain" /> : null}
    {!hasStructuredContent && question.content && !isImageSource(question.content) ? <p className="whitespace-pre-wrap leading-7 text-slate-800">{question.content}</p> : null}
  </div>;
}
