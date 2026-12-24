import crypto from "node:crypto";
import { describe, expect, it, beforeEach } from "vitest";
import {
  LEGACY_MD5_PREFIX,
  hashAdminPassword,
  isLegacyPasswordHash,
  verifyAdminPassword,
} from "@/lib/admin-password";
import { resetRateLimitStoreForTest } from "@/lib/rate-limit";
import {
  authenticateAdminUser,
  createAdminUserAdmin,
  deleteAdminUserAdmin,
} from "@/features/admin-users/service";
import { getAdminUserRepo } from "@/lib/repo-factory";
import { env } from "@/lib/env";
import { POST as loginPost } from "@/app/api/admin/auth/login/route";

function md5Hex(plain: string): string {
  return crypto.createHash("md5").update(plain, "utf8").digest("hex");
}

describe("Phase 4H: Legacy AdminCP Users & Transparent MD5 → scrypt Upgrade", () => {
  beforeEach(() => {
    resetRateLimitStoreForTest();
  });

  it("verifies both scrypt and legacy-md5 hashes (including short legacy passwords)", async () => {
    const scryptHash = await hashAdminPassword("StrongPass!123");
    expect(isLegacyPasswordHash(scryptHash)).toBe(false);
    expect(await verifyAdminPassword("StrongPass!123", scryptHash)).toBe(true);
    expect(await verifyAdminPassword("WrongPass!123", scryptHash)).toBe(false);

    const legacyShortPass = "123456";
    const legacyHash = `${LEGACY_MD5_PREFIX}${md5Hex(legacyShortPass)}`;
    expect(isLegacyPasswordHash(legacyHash)).toBe(true);
    expect(await verifyAdminPassword(legacyShortPass, legacyHash)).toBe(true);
    expect(await verifyAdminPassword("654321", legacyHash)).toBe(false);
    expect(await verifyAdminPassword(legacyShortPass, `${LEGACY_MD5_PREFIX}not-valid`)).toBe(false);
    expect(await verifyAdminPassword(legacyShortPass, "plain-text")).toBe(false);
  });

  it("authenticates by username with legacy-md5 and transparently upgrades hash to scrypt", async () => {
    const repo = getAdminUserRepo();
    const legacyPass = "Old456";
    const user = await repo.create({
      username: "legacy_upgrade_u",
      email: "legacy-upgrade@example.com",
      fullName: "Legacy Upgrade User",
      role: "editor",
      isActive: true,
      passwordHash: `${LEGACY_MD5_PREFIX}${md5Hex(legacyPass)}`,
    });

    try {
      // Wrong password must fail and NOT upgrade
      expect(await authenticateAdminUser("LEGACY_UPGRADE_U", "wrong")).toBeNull();
      const afterFail = await repo.findById(user.id);
      expect(isLegacyPasswordHash(afterFail?.passwordHash ?? "")).toBe(true);

      // Right password succeeds and upgrades hash to scrypt$
      const authed = await authenticateAdminUser("legacy_upgrade_u", legacyPass);
      expect(authed).not.toBeNull();
      expect(authed?.username).toBe("legacy_upgrade_u");

      const afterOk = await repo.findById(user.id);
      expect(afterOk?.passwordHash.startsWith("scrypt$")).toBe(true);
      expect(isLegacyPasswordHash(afterOk?.passwordHash ?? "")).toBe(false);

      // Subsequent login works against the upgraded scrypt hash
      const authedAgain = await authenticateAdminUser("legacy_upgrade_u", legacyPass);
      expect(authedAgain?.id).toBe(user.id);
    } finally {
      await deleteAdminUserAdmin(user.id, "other-actor");
    }
  });

  it("disambiguates two legacy accounts sharing the same email address", async () => {
    const repo = getAdminUserRepo();
    const sharedEmail = "shared-legacy@example.com";
    const u1 = await repo.create({
      username: "shared_admin",
      email: sharedEmail,
      fullName: "Shared Admin",
      role: "super_admin",
      isActive: true,
      passwordHash: `${LEGACY_MD5_PREFIX}${md5Hex("passAdmin1")}`,
    });
    const u2 = await repo.create({
      username: "shared_staff",
      email: sharedEmail,
      fullName: "Shared Staff",
      role: "super_admin",
      isActive: true,
      passwordHash: `${LEGACY_MD5_PREFIX}${md5Hex("passStaff2")}`,
    });

    try {
      // Shared email matches whichever account owns the password
      const match1 = await authenticateAdminUser(sharedEmail, "passAdmin1");
      expect(match1?.username).toBe("shared_admin");

      const match2 = await authenticateAdminUser(sharedEmail, "passStaff2");
      expect(match2?.username).toBe("shared_staff");

      // Username strictly targets that specific account
      expect(await authenticateAdminUser("shared_admin", "passStaff2")).toBeNull();
    } finally {
      await repo.delete(u1.id);
      await repo.delete(u2.id);
    }
  });

  it("accepts both { identifier, password } and legacy { email, password } on login API", async () => {
    const prevSecret = env.ADMIN_SESSION_SECRET;
    (env as { ADMIN_SESSION_SECRET?: string }).ADMIN_SESSION_SECRET =
      "unit-test-admin-session-secret-minimum-32-chars!";
    const created = await createAdminUserAdmin({
      username: "api_login_u",
      email: "api-login-u@example.com",
      fullName: "API Login User",
      role: "sales",
      password: "StrongPassword!99",
    });
    expect(created.ok).toBe(true);
    if (!created.ok) {
      (env as { ADMIN_SESSION_SECRET?: string }).ADMIN_SESSION_SECRET = prevSecret;
      return;
    }

    try {
      const r1 = await loginPost(
        new Request("http://localhost:3030/api/admin/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-real-ip": "198.51.100.11" },
          body: JSON.stringify({ identifier: "api_login_u", password: "StrongPassword!99" }),
        }),
      );
      expect(r1.status).toBe(200);

      const r2 = await loginPost(
        new Request("http://localhost:3030/api/admin/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-real-ip": "198.51.100.12" },
          body: JSON.stringify({ email: "api-login-u@example.com", password: "StrongPassword!99" }),
        }),
      );
      expect(r2.status).toBe(200);

      const rBad = await loginPost(
        new Request("http://localhost:3030/api/admin/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-real-ip": "198.51.100.13" },
          body: JSON.stringify({ identifier: "api_login_u", password: "Wrong" }),
        }),
      );
      expect(rBad.status).toBe(401);
    } finally {
      await deleteAdminUserAdmin(created.item.id, "other-actor");
      (env as { ADMIN_SESSION_SECRET?: string }).ADMIN_SESSION_SECRET = prevSecret;
    }
  });
});
