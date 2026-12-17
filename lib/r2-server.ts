import "server-only";
import { GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { ignoreAwsSdkNodeVersionWarning } from "./aws-node-warning";
import { AdminError } from "./admin/model";

function requiredEnv(name: string) {
  const value = process.env[name]?.trim();
  if (!value) throw new AdminError(503, "Chưa cấu hình kho media.");
  return value;
}

export function r2Bucket() {
  return process.env.R2_BUCKET_NAME?.trim() || process.env.R2_BUCKET?.trim() || "topik";
}

export function r2Client() {
  ignoreAwsSdkNodeVersionWarning();
  const accountId = requiredEnv("R2_ACCOUNT_ID");
  return new S3Client({
    region: "auto",
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: requiredEnv("R2_ACCESS_KEY_ID"),
      secretAccessKey: requiredEnv("R2_SECRET_ACCESS_KEY"),
    },
  });
}

export async function putR2Object(key: string, body: string | Uint8Array, contentType: string, cacheControl?: string) {
  await r2Client().send(new PutObjectCommand({
    Bucket: r2Bucket(),
    Key: key,
    Body: body,
    ContentType: contentType,
    ...(cacheControl ? { CacheControl: cacheControl } : {}),
  }));
}

export async function getR2ObjectText(key: string): Promise<string | null> {
  try {
    const response = await r2Client().send(new GetObjectCommand({ Bucket: r2Bucket(), Key: key }));
    return (await response.Body?.transformToString("utf-8")) ?? null;
  } catch (error) {
    if ((error as { name?: string; Code?: string }).name === "NoSuchKey" || (error as { name?: string; Code?: string }).Code === "NoSuchKey") return null;
    throw error;
  }
}
