import { ImageResponse } from "next/og";
import { join } from "node:path";
import { readFile } from "node:fs/promises";
import { defaultTitle } from "@/lib/seo";

export const alt = defaultTitle;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const mascot = await readFile(join(process.cwd(), "public/brand/mascot-v2-512x512.png"), "base64");

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "linear-gradient(135deg, #102d49 0%, #166756 55%, #1a3d32 100%)",
          color: "#f4f7ee",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", maxWidth: 680 }}>
          <div style={{ fontSize: 28, letterSpacing: 6, fontWeight: 700, color: "#dcebba" }}>
            TOPIK
          </div>
          <div style={{ marginTop: 28, fontSize: 72, fontWeight: 800, lineHeight: 1.05 }}>
            Luyện thi TOPIK
          </div>
          <div style={{ marginTop: 18, fontSize: 36, fontWeight: 600, color: "#e4f0d8" }}>
            Đề I · II · 기출문제 · giải thích tiếng Việt
          </div>
          <div style={{ marginTop: 28, fontSize: 26, color: "#c5d8c8" }}>
            Nghe · Đọc · Viết · Shadowing · Flashcard
          </div>
        </div>
        {/* OG image is not in the page a11y tree; alt is exported as `alt`. */}
        {/* eslint-disable-next-line jsx-a11y/alt-text */}
        <img
          src={`data:image/png;base64,${mascot}`}
          width={360}
          height={360}
          style={{ borderRadius: 40 }}
        />
      </div>
    ),
    { ...size },
  );
}
