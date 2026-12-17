import { createReadStream } from "node:fs";
import { readFile, stat } from "node:fs/promises";
import { Readable } from "node:stream";
import path from "node:path";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (process.env.NODE_ENV === "production") return new Response(null, { status: 404 });
  const params = new URL(request.url).searchParams;
  const lesson = params.get("lesson") ?? "";
  const version = params.get("version") ?? "";
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(lesson) || !/^[a-f0-9]{16}$/.test(version)) return new Response(null, { status: 400 });
  const directory = path.join(process.cwd(), "tmp-shadowing/pipeline", lesson, version);
  try {
    const manifest = JSON.parse(await readFile(path.join(directory, "manifest.json"), "utf8")) as { video: string; adoptedFinal?: boolean };
    const file = manifest.adoptedFinal ? path.join(process.cwd(), "public/shadowing", `${lesson}.mp4`) : path.join(directory, "final.mp4");
    if (path.resolve(manifest.video) !== file) return new Response(null, { status: 409 });
    const size = (await stat(file)).size;
    const match = /^bytes=(\d+)-(\d*)$/.exec(request.headers.get("range") ?? "");
    const start = match ? Number(match[1]) : 0;
    const end = match && match[2] ? Math.min(Number(match[2]), size - 1) : match ? Math.min(start + 4 * 1024 * 1024 - 1, size - 1) : size - 1;
    if (start >= size || end < start) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
    const headers = new Headers({ "Content-Type": "video/mp4", "Accept-Ranges": "bytes", "Content-Length": String(end - start + 1), "Cache-Control": "no-store" });
    if (match) headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
    return new Response(Readable.toWeb(createReadStream(file, { start, end })) as ReadableStream, { status: match ? 206 : 200, headers });
  } catch {
    return new Response(null, { status: 404 });
  }
}
