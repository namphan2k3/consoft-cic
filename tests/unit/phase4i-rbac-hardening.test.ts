import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { env } from "@/lib/env";
import { requireAdminApiAuth } from "@/lib/admin-auth";
import {
  ADMIN_SESSION_COOKIE,
  signAdminSession,
} from "@/lib/admin-session";
import {
  ADMIN_ROLE_GUIDE,
  ADMIN_ROLE_MATRIX_ROWS,
} from "@/lib/admin-labels";
import {
  createAdminUserAccount,
  deleteAdminUserAdmin,
  updateAdminUserAdmin,
} from "@/features/admin-users/service";

const TEST_SECRET = "phase4i-rbac-hardening-secret-minimum-32-chars!!";

function makeRequestWithToken(token: string): Request {
  return new Request("http://localhost:3030/api/admin/check", {
    headers: {
      cookie: `${ADMIN_SESSION_COOKIE}=${encodeURIComponent(token)}`,
    },
  });
}

describe("Phase 4I – Live RBAC Session Revocation, Role Sync & Role Guide", () => {
  let prevSecret: string | undefined;

  beforeEach(() => {
    prevSecret = env.ADMIN_SESSION_SECRET;
    (env as { ADMIN_SESSION_SECRET?: string }).ADMIN_SESSION_SECRET = TEST_SECRET;
  });

  afterEach(() => {
    (env as { ADMIN_SESSION_SECRET?: string }).ADMIN_SESSION_SECRET = prevSecret;
  });

  it("enforces live role checks for sales, editor, and super_admin", async () => {
    const suffix = Date.now();
    const sales = await createAdminUserAccount({
      email: `rbac-sales-${suffix}@cic.com.vn`,
      fullName: "Sales User",
      role: "sales",
      password: "StrongPassword!1",
    });
    const editor = await createAdminUserAccount({
      email: `rbac-editor-${suffix}@cic.com.vn`,
      fullName: "Editor User",
      role: "editor",
      password: "StrongPassword!2",
    });
    const admin = await createAdminUserAccount({
      email: `rbac-admin-${suffix}@cic.com.vn`,
      fullName: "Admin User",
      role: "super_admin",
      password: "StrongPassword!3",
    });

    try {
      const salesToken = signAdminSession(sales, { secret: TEST_SECRET });
      const editorToken = signAdminSession(editor, { secret: TEST_SECRET });
      const adminToken = signAdminSession(admin, { secret: TEST_SECRET });

      expect((await requireAdminApiAuth(makeRequestWithToken(salesToken), "sales")).ok).toBe(true);
      const salesEditor = await requireAdminApiAuth(makeRequestWithToken(salesToken), "editor");
      expect(salesEditor.ok).toBe(false);
      if (!salesEditor.ok) expect(salesEditor.response.status).toBe(403);
      const salesAdmin = await requireAdminApiAuth(makeRequestWithToken(salesToken), "super_admin");
      expect(salesAdmin.ok).toBe(false);
      if (!salesAdmin.ok) expect(salesAdmin.response.status).toBe(403);

      expect((await requireAdminApiAuth(makeRequestWithToken(editorToken), "sales")).ok).toBe(true);
      expect((await requireAdminApiAuth(makeRequestWithToken(editorToken), "editor")).ok).toBe(true);
      const editorAdmin = await requireAdminApiAuth(makeRequestWithToken(editorToken), "super_admin");
      expect(editorAdmin.ok).toBe(false);
      if (!editorAdmin.ok) expect(editorAdmin.response.status).toBe(403);

      expect((await requireAdminApiAuth(makeRequestWithToken(adminToken), "sales")).ok).toBe(true);
      expect((await requireAdminApiAuth(makeRequestWithToken(adminToken), "editor")).ok).toBe(true);
      expect((await requireAdminApiAuth(makeRequestWithToken(adminToken), "super_admin")).ok).toBe(true);
    } finally {
      await deleteAdminUserAdmin(sales.id, "cleanup-actor");
      await deleteAdminUserAdmin(editor.id, "cleanup-actor");
      await deleteAdminUserAdmin(admin.id, "cleanup-actor");
    }
  });

  it("applies role downgrade, account lock, and deletion immediately on an existing signed cookie", async () => {
    const suffix = Date.now();
    // Keep a separate active super_admin so demoting/deleting target is permitted
    const keeper = await createAdminUserAccount({
      email: `rbac-keeper-${suffix}@cic.com.vn`,
      fullName: "Keeper Admin",
      role: "super_admin",
      password: "StrongPassword!9",
    });
    const target = await createAdminUserAccount({
      email: `rbac-target-${suffix}@cic.com.vn`,
      fullName: "Target Admin",
      role: "super_admin",
      password: "StrongPassword!8",
    });

    try {
      const targetToken = signAdminSession(target, { secret: TEST_SECRET });

      // Initially allowed as super_admin
      const initial = await requireAdminApiAuth(makeRequestWithToken(targetToken), "super_admin");
      expect(initial.ok).toBe(true);

      // Downgrade role to sales WITHOUT re-issuing cookie
      const downgraded = await updateAdminUserAdmin(target.id, { role: "sales" }, keeper.id);
      expect(downgraded.ok).toBe(true);

      const afterDowngradeSales = await requireAdminApiAuth(
        makeRequestWithToken(targetToken),
        "sales",
      );
      expect(afterDowngradeSales.ok).toBe(true);
      if (afterDowngradeSales.ok) {
        expect(afterDowngradeSales.session.role).toBe("sales");
      }

      const afterDowngradeEditor = await requireAdminApiAuth(
        makeRequestWithToken(targetToken),
        "editor",
      );
      expect(afterDowngradeEditor.ok).toBe(false);
      if (!afterDowngradeEditor.ok) expect(afterDowngradeEditor.response.status).toBe(403);

      const afterDowngradeAdmin = await requireAdminApiAuth(
        makeRequestWithToken(targetToken),
        "super_admin",
      );
      expect(afterDowngradeAdmin.ok).toBe(false);
      if (!afterDowngradeAdmin.ok) expect(afterDowngradeAdmin.response.status).toBe(403);

      // Lock account -> immediately returns 401 and clears cookie
      const locked = await updateAdminUserAdmin(target.id, { isActive: false }, keeper.id);
      expect(locked.ok).toBe(true);

      const afterLock = await requireAdminApiAuth(makeRequestWithToken(targetToken), "sales");
      expect(afterLock.ok).toBe(false);
      if (!afterLock.ok) {
        expect(afterLock.response.status).toBe(401);
        expect(afterLock.response.headers.get("set-cookie")).toContain("Max-Age=0");
      }

      // Delete account -> immediately returns 401 and clears cookie
      await deleteAdminUserAdmin(target.id, keeper.id);
      const afterDelete = await requireAdminApiAuth(makeRequestWithToken(targetToken), "sales");
      expect(afterDelete.ok).toBe(false);
      if (!afterDelete.ok) {
        expect(afterDelete.response.status).toBe(401);
        expect(afterDelete.response.headers.get("set-cookie")).toContain("Max-Age=0");
      }
    } finally {
      await deleteAdminUserAdmin(target.id, "cleanup-actor");
      await deleteAdminUserAdmin(keeper.id, "cleanup-actor");
    }
  });

  it("provides complete Vietnamese role guide data without technical jargon", () => {
    const roles = ["sales", "editor", "super_admin"] as const;
    for (const r of roles) {
      expect(ADMIN_ROLE_GUIDE[r].label.length).toBeGreaterThan(0);
      expect(ADMIN_ROLE_GUIDE[r].shortDesc.length).toBeGreaterThan(0);
      expect(ADMIN_ROLE_GUIDE[r].allowedAreas.length).toBeGreaterThan(0);
    }
    expect(ADMIN_ROLE_MATRIX_ROWS.length).toBe(15);

    const combinedText = JSON.stringify({
      guide: ADMIN_ROLE_GUIDE,
      matrix: ADMIN_ROLE_MATRIX_ROWS,
    });
    expect(combinedText).not.toMatch(/\b(?:RBAC|HMAC|SSR|Schema|Cookie|Session|Leads|Slug|CSV|API)\b/i);
  });
});
