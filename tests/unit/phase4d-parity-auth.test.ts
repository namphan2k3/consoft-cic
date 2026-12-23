import { describe, expect, it } from "vitest";
import {
  authenticateAdminUser,
  changeOwnAdminPassword,
  createAdminUserAdmin,
  deleteAdminUserAdmin,
} from "@/features/admin-users/service";

describe("Phase 4D Parity – Self-service Change Password", () => {
  it("validates current password, mismatch, length, same-password, and updates hash cleanly", async () => {
    const email = `parity-chg-${Date.now()}@cic.com.vn`;
    const initialPassword = "OldPassword!2026";
    const newPassword = "NewPassword!2026";

    const created = await createAdminUserAdmin({
      email,
      fullName: "Nhân viên kiểm thử đổi mật khẩu",
      role: "sales",
      password: initialPassword,
    });
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    try {
      // Wrong current password
      const wrongOld = await changeOwnAdminPassword(created.item.id, {
        currentPassword: "WrongPassword!1",
        newPassword,
        confirmPassword: newPassword,
      });
      expect(wrongOld.ok).toBe(false);
      if (!wrongOld.ok) {
        expect(wrongOld.status).toBe(400);
        expect(wrongOld.error).toContain("hiện tại");
      }

      // Mismatch confirm
      const mismatch = await changeOwnAdminPassword(created.item.id, {
        currentPassword: initialPassword,
        newPassword,
        confirmPassword: "DifferentPassword!2026",
      });
      expect(mismatch.ok).toBe(false);

      // Too short
      const tooShort = await changeOwnAdminPassword(created.item.id, {
        currentPassword: initialPassword,
        newPassword: "short",
        confirmPassword: "short",
      });
      expect(tooShort.ok).toBe(false);

      // Same as current
      const samePass = await changeOwnAdminPassword(created.item.id, {
        currentPassword: initialPassword,
        newPassword: initialPassword,
        confirmPassword: initialPassword,
      });
      expect(samePass.ok).toBe(false);

      // Valid change
      const changed = await changeOwnAdminPassword(created.item.id, {
        currentPassword: initialPassword,
        newPassword,
        confirmPassword: newPassword,
      });
      expect(changed.ok).toBe(true);

      // Old password rejected, new password accepted
      expect(await authenticateAdminUser(email, initialPassword)).toBeNull();
      const reAuthed = await authenticateAdminUser(email, newPassword);
      expect(reAuthed?.id).toBe(created.item.id);
    } finally {
      await deleteAdminUserAdmin(created.item.id, "test-cleanup-actor");
    }
  });
});
