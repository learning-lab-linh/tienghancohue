import { AdminError } from "@/lib/admin/model";
import { body, failure, json } from "@/lib/admin/server";
import { signMediaKeys } from "@/lib/media-sign";
import { requireUser } from "@/lib/require-user";

export const runtime = "nodejs";

const windowMs = 60_000;
const maxHits = 40;
const hits = new Map<string, number[]>();

function rateLimited(uid: string) {
  const now = Date.now();
  const recent = (hits.get(uid) ?? []).filter((at) => now - at < windowMs);
  if (recent.length >= maxHits) {
    hits.set(uid, recent);
    return true;
  }
  recent.push(now);
  hits.set(uid, recent);
  return false;
}

export async function POST(request: Request) {
  try {
    const user = await requireUser(request);
    if (rateLimited(user.uid)) throw new AdminError(429, "Bạn thao tác hơi nhanh. Đợi một lát rồi thử lại.");
    const payload = await body(request);
    const keys = payload.keys;
    if (!Array.isArray(keys) || keys.some((key) => typeof key !== "string")) throw new AdminError(400, "Danh sách file không hợp lệ.");
    return json(await signMediaKeys(keys));
  } catch (error) {
    return failure(error);
  }
}
