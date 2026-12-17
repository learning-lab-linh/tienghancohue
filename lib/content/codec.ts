import { createHash } from "node:crypto";

export function contentId(key: string) {
  if (!/^[a-z0-9-]+(?:\/[a-z0-9-]+)*$/.test(key)) throw new Error("Invalid content key");
  return createHash("sha256").update(key).digest("hex");
}

export function encodeContent(value: unknown) {
  const bytes = Buffer.from(JSON.stringify(value), "utf8");
  const version = createHash("sha256").update(bytes).digest("hex");
  const chunks: string[] = [];
  for (let i = 0; i < bytes.length; i += 500000) chunks.push(bytes.subarray(i, i + 500000).toString("base64"));
  return { version, chunks };
}

export function decodeContent(version: string, chunks: string[]): unknown {
  const bytes = Buffer.concat(chunks.map(chunk => Buffer.from(chunk, "base64")));
  if (createHash("sha256").update(bytes).digest("hex") !== version) throw new Error("Content integrity check failed");
  return JSON.parse(bytes.toString("utf8"));
}
