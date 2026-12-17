import "server-only";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { AdminError } from "./admin/model";
import { mediaObjectKey } from "./media";
import { r2Bucket, r2Client } from "./r2-server";

export const mediaSignTtlSeconds = 4 * 60 * 60;
export const maxSignedKeys = 4;

export async function signMediaKeys(paths: readonly string[]) {
  if (!paths.length || paths.length > maxSignedKeys) throw new AdminError(400, "Danh sách file không hợp lệ.");
  const keys = [...new Set(paths.map((path) => {
    const key = mediaObjectKey(path);
    if (!key) throw new AdminError(400, "Đường dẫn media không hợp lệ.");
    return key;
  }))];
  const client = r2Client();
  const bucket = r2Bucket();
  const urls: Record<string, string> = {};
  await Promise.all(keys.map(async (key) => {
    urls[key] = await getSignedUrl(client, new GetObjectCommand({ Bucket: bucket, Key: key }), { expiresIn: mediaSignTtlSeconds });
  }));
  return { urls, expiresAt: Date.now() + mediaSignTtlSeconds * 1000 };
}
