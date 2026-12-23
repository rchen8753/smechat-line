import "server-only";
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { env } from "@/lib/env";

// AES-256-GCM，用來加密儲存於資料庫的 LINE 憑證。
// ENCRYPTION_KEY：32 bytes 的 base64 字串（openssl rand -base64 32），
// 或任何 32 字以上的隨機字串（方便只用手機設定的人），後者以 SHA-256 轉成金鑰。
const BASE64_32_BYTES = /^[A-Za-z0-9+/]{43}=$/;
function key(): Buffer {
  const raw = env.encryptionKey.trim();
  if (BASE64_32_BYTES.test(raw)) return Buffer.from(raw, "base64");
  if (raw.length < 32) throw new Error("ENCRYPTION_KEY 太短：請使用 32 字以上的隨機字串");
  return createHash("sha256").update(raw, "utf8").digest();
}

export function encrypt(plain: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(), iv);
  const data = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  return [iv, cipher.getAuthTag(), data].map((b) => b.toString("base64")).join(".");
}

export function decrypt(payload: string): string {
  const [iv, tag, data] = payload.split(".").map((s) => Buffer.from(s, "base64"));
  const decipher = createDecipheriv("aes-256-gcm", key(), iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(data), decipher.final()]).toString("utf8");
}
