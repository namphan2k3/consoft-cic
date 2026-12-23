import { afterEach, describe, expect, it } from "vitest";
import { hashAdminPassword, verifyAdminPassword } from "@/lib/admin-password";
import {
  ADMIN_SESSION_COOKIE,
  hasAdminRole,
  signAdminSession,
  verifyAdminSession,
} from "@/lib/admin-session";
import { setDbAdapterForTest, type DbAdapter, type DbRow } from "@/lib/db-client";
import { dbLeadRepo } from "@/features/leads/db.repo";
import { dbAdminUserRepo } from "@/features/admin-users/db.repo";

const TEST_SECRET = "test-secret-key-with-more-than-32-characters-123456";

function createTestDb(): DbAdapter {
  const tables = new Map<string, DbRow[]>();
  const get = (t: string) => {
    let arr = tables.get(t);
    if (!arr) {
      arr = [];
      tables.set(t, arr);
    }
    return arr;
  };
  const matches = (row: DbRow, where?: Record<string, string | number | boolean | null>) => {
    if (!where) return true;
    return Object.entries(where).every(([k, v]) =>
      v === null ? row[k] == null : row[k] === v,
    );
  };
  return {
    async selectAll(table, options) {
      return get(table).filter((r) => matches(r, options?.where));
    },
    async selectOne(table, where) {
      return get(table).find((r) => matches(r, where)) ?? null;
    },
    async insertOne(table, values) {
      const row = { ...values, created_at: new Date().toISOString(), updated_at: new Date().toISOString() };
      get(table).unshift(row);
      return row;
    },
    async upsertOne(table, values, conflictColumn) {
      const arr = get(table);
      const idx = arr.findIndex((r) => r[conflictColumn] === values[conflictColumn]);
      if (idx >= 0) {
        arr[idx] = { ...arr[idx], ...values };
        return arr[idx];
      }
      arr.push({ ...values });
      return values;
    },
    async updateOne(table, where, values) {
      const arr = get(table);
      const idx = arr.findIndex((r) => matches(r, where));
      if (idx === -1) return null;
      arr[idx] = { ...arr[idx], ...values, updated_at: new Date().toISOString() };
      return arr[idx];
    },
    async deleteOne(table, where) {
      const arr = get(table);
      const idx = arr.findIndex((r) => matches(r, where));
      if (idx === -1) return false;
      arr.splice(idx, 1);
      return true;
    },
    async count(table, where) {
      return get(table).filter((r) => matches(r, where)).length;
    },
  };
}

describe("Phase 4A – Zero-Trust CMS Auth, RBAC & Leads CRUD", () => {
  afterEach(() => {
    setDbAdapterForTest(null);
  });

  it("hashes and verifies admin passwords with scrypt + constant-time comparison", async () => {
    const hash = await hashAdminPassword("Str0ng!Pass2026");
    expect(hash.startsWith("scrypt$")).toBe(true);
    expect(await verifyAdminPassword("Str0ng!Pass2026", hash)).toBe(true);
    expect(await verifyAdminPassword("wrong-password", hash)).toBe(false);
    expect(await verifyAdminPassword("Str0ng!Pass2026", "plaintext")).toBe(false);
  });

  it("signs, verifies, and rejects tampered or expired HMAC session tokens", () => {
    const now = 1_700_000_000;
    const token = signAdminSession(
      { id: "adm-1", email: "admin@cic.com.vn", fullName: "Admin CIC", role: "editor" },
      { secret: TEST_SECRET, nowSeconds: now, ttlSeconds: 3600 },
    );
    expect(ADMIN_SESSION_COOKIE).toBe("consoft_admin_session");

    const verified = verifyAdminSession(token, { secret: TEST_SECRET, nowSeconds: now + 100 });
    expect(verified?.sub).toBe("adm-1");
    expect(verified?.role).toBe("editor");

    // Tampered token rejected
    const [body, sig] = token.split(".");
    const tampered = `${body}.${sig.slice(0, -1)}${sig.endsWith("a") ? "b" : "a"}`;
    expect(verifyAdminSession(tampered, { secret: TEST_SECRET, nowSeconds: now + 100 })).toBeNull();

    // Expired token rejected
    expect(verifyAdminSession(token, { secret: TEST_SECRET, nowSeconds: now + 4000 })).toBeNull();

    // Wrong secret rejected
    expect(
      verifyAdminSession(token, { secret: `${TEST_SECRET}-other`, nowSeconds: now + 100 }),
    ).toBeNull();

    // RBAC hierarchy
    expect(hasAdminRole("super_admin", "editor")).toBe(true);
    expect(hasAdminRole("editor", "sales")).toBe(true);
    expect(hasAdminRole("sales", "editor")).toBe(false);
    expect(hasAdminRole("editor", "super_admin")).toBe(false);
  });

  it("supports full CRUD lifecycle on leads and admin_users via DbAdapter", async () => {
    setDbAdapterForTest(createTestDb());

    const created = await dbLeadRepo.create({
      leadType: "pricing",
      fullName: "Tran Van Test",
      company: "CIC Lab",
      email: "test@example.com",
      phone: "0901234567",
      address: "Hanoi",
      subject: "Bao gia ETABS",
      message: "Can tu van 5 license",
      sourcePage: "admin:manual",
    });
    expect(created.status).toBe("new");

    const found = await dbLeadRepo.findById(created.id);
    expect(found?.fullName).toBe("Tran Van Test");

    // Partial status PATCH keeps other fields intact
    const patched = await dbLeadRepo.update(created.id, { status: "processing" });
    expect(patched?.status).toBe("processing");
    expect(patched?.email).toBe("test@example.com");
    expect(patched?.message).toBe("Can tu van 5 license");

    expect(await dbLeadRepo.delete(created.id)).toBe(true);
    expect(await dbLeadRepo.findById(created.id)).toBeNull();

    const admin = await dbAdminUserRepo.create({
      email: "ops@cic.com.vn",
      fullName: "Ops Manager",
      role: "super_admin",
      isActive: true,
      passwordHash: "scrypt$0011223344556677$aa",
    });
    expect((await dbAdminUserRepo.findByEmail("OPS@CIC.COM.VN"))?.id).toBe(admin.id);
    expect(await dbAdminUserRepo.delete(admin.id)).toBe(true);
  });
});
