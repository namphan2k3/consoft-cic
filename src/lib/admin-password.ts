import "server-only";
import crypto from "node:crypto";

const SCRYPT_N = 16384;
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const KEY_LEN = 64;

export const LEGACY_MD5_PREFIX = "legacy-md5$";

export function isLegacyPasswordHash(stored: string): boolean {
  return stored.startsWith(LEGACY_MD5_PREFIX);
}

/**
 * Hashes a plaintext password using Node.js native scrypt with a random 16-byte salt.
 * Stored format: `scrypt$<saltHex>$<hashHex>`
 */
export async function hashAdminPassword(
  plain: string,
  options?: { allowLegacyShort?: boolean },
): Promise<string> {
  const minLen = options?.allowLegacyShort ? 1 : 8;
  if (!plain || plain.length < minLen) {
    throw new Error("Mật khẩu quản trị phải có tối thiểu 8 ký tự.");
  }
  const salt = crypto.randomBytes(16);
  const derived = await new Promise<Buffer>((resolve, reject) => {
    crypto.scrypt(plain, salt, KEY_LEN, { N: SCRYPT_N, r: SCRYPT_R, p: SCRYPT_P }, (err, buf) => {
      if (err) reject(err);
      else resolve(buf);
    });
  });
  return `scrypt$${salt.toString("hex")}$${derived.toString("hex")}`;
}

/**
 * Constant-time password verification against a stored `scrypt$...` hash
 * or a migrated legacy `legacy-md5$<32-hex>` hash (transparently upgraded on login).
 */
export async function verifyAdminPassword(plain: string, stored: string): Promise<boolean> {
  if (!plain || !stored) return false;

  if (isLegacyPasswordHash(stored)) {
    const md5Hex = stored.slice(LEGACY_MD5_PREFIX.length).trim();
    if (!/^[a-f0-9]{32}$/i.test(md5Hex)) return false;
    try {
      const expected = Buffer.from(md5Hex, "hex");
      const actual = crypto.createHash("md5").update(plain, "utf8").digest();
      if (expected.length !== actual.length) return false;
      return crypto.timingSafeEqual(expected, actual);
    } catch {
      return false;
    }
  }

  const parts = stored.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const [, saltHex, hashHex] = parts;
  if (!saltHex || !hashHex) return false;

  try {
    const salt = Buffer.from(saltHex, "hex");
    const expected = Buffer.from(hashHex, "hex");
    if (salt.length < 8 || expected.length !== KEY_LEN) return false;
    const derived = await new Promise<Buffer>((resolve, reject) => {
      crypto.scrypt(plain, salt, KEY_LEN, { N: SCRYPT_N, r: SCRYPT_R, p: SCRYPT_P }, (err, buf) => {
        if (err) reject(err);
        else resolve(buf);
      });
    });
    return crypto.timingSafeEqual(expected, derived);
  } catch {
    return false;
  }
}
