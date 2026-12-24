import "server-only";
import { z } from "zod";
import {
  hashAdminPassword,
  isLegacyPasswordHash,
  verifyAdminPassword,
} from "@/lib/admin-password";
import { getAdminUserRepo } from "@/lib/repo-factory";
import {
  adminRoleSchema,
  publicAdminUserSchema,
  upsertAdminUserInputSchema,
  usernameInputSchema,
  type AdminUser,
  type PublicAdminUser,
} from "./schema";

const updateAdminUserPatchSchema = z.object({
  username: usernameInputSchema.optional(),
  fullName: z.string().trim().min(2, "Vui lòng nhập họ tên.").max(120).optional(),
  role: adminRoleSchema.optional(),
  isActive: z.boolean().optional(),
  password: z.string().min(8, "Mật khẩu mới tối thiểu 8 ký tự.").max(128).optional(),
});

export const changeOwnPasswordInputSchema = z
  .object({
    currentPassword: z.string().min(1, "Vui lòng nhập mật khẩu hiện tại."),
    newPassword: z
      .string()
      .min(8, "Mật khẩu mới tối thiểu 8 ký tự.")
      .max(128, "Mật khẩu mới tối đa 128 ký tự."),
    confirmPassword: z.string().min(1, "Vui lòng nhập lại mật khẩu mới."),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Mật khẩu nhập lại không khớp.",
    path: ["confirmPassword"],
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    message: "Mật khẩu mới phải khác mật khẩu hiện tại.",
    path: ["newPassword"],
  });

export async function changeOwnAdminPassword(
  userId: string,
  rawInput: unknown,
): Promise<{ ok: true } | { ok: false; error: string; status: 400 | 404 }> {
  const parsed = changeOwnPasswordInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Dữ liệu đổi mật khẩu không hợp lệ.",
      status: 400,
    };
  }
  const repo = getAdminUserRepo();
  const user = await repo.findById(userId);
  if (!user || !user.isActive) {
    return { ok: false, error: "Không tìm thấy tài khoản đang hoạt động.", status: 404 };
  }
  const valid = await verifyAdminPassword(parsed.data.currentPassword, user.passwordHash);
  if (!valid) {
    return { ok: false, error: "Mật khẩu hiện tại không chính xác.", status: 400 };
  }
  const passwordHash = await hashAdminPassword(parsed.data.newPassword);
  await repo.update(userId, { passwordHash });
  return { ok: true };
}

function toPublic(u: AdminUser): PublicAdminUser {
  return publicAdminUserSchema.parse({
    id: u.id,
    username: u.username ?? null,
    email: u.email,
    fullName: u.fullName,
    role: u.role,
    isActive: u.isActive,
    lastLoginAt: u.lastLoginAt,
    createdAt: u.createdAt,
    updatedAt: u.updatedAt,
  });
}

function normalizeUsername(raw?: string | null): string | null {
  const clean = (raw ?? "").trim().toLowerCase();
  return clean ? clean : null;
}

/**
 * Authenticates an admin user by username OR email.
 * If matched against a migrated `legacy-md5$` hash, transparently upgrades it to `scrypt$`.
 */
export async function authenticateAdminUser(
  identifier: string,
  plainPassword: string,
): Promise<PublicAdminUser | null> {
  const clean = identifier.trim().toLowerCase();
  if (!clean || !plainPassword) return null;

  const repo = getAdminUserRepo();
  const byUsername = await repo.findByUsername(clean);
  const candidates: AdminUser[] = byUsername
    ? [byUsername]
    : clean.includes("@")
      ? await repo.findAllByEmail(clean)
      : [];

  for (const user of candidates) {
    if (!user.isActive) continue;
    const ok = await verifyAdminPassword(plainPassword, user.passwordHash);
    if (!ok) continue;

    const patch: Parameters<typeof repo.update>[1] = {
      lastLoginAt: new Date().toISOString(),
    };
    if (isLegacyPasswordHash(user.passwordHash)) {
      patch.passwordHash = await hashAdminPassword(plainPassword, {
        allowLegacyShort: true,
      });
    }
    await repo.update(user.id, patch);
    return toPublic(user);
  }
  return null;
}

export async function listPublicAdminUsers(): Promise<PublicAdminUser[]> {
  const all = await getAdminUserRepo().findAll();
  return all.map(toPublic);
}

export async function getPublicAdminUserById(id: string): Promise<PublicAdminUser | null> {
  const u = await getAdminUserRepo().findById(id);
  return u ? toPublic(u) : null;
}

export async function createAdminUserAccount(input: {
  username?: string | null;
  email: string;
  fullName: string;
  role: "sales" | "editor" | "super_admin";
  password: string;
  isActive?: boolean;
}): Promise<PublicAdminUser> {
  const passwordHash = await hashAdminPassword(input.password);
  const created = await getAdminUserRepo().create({
    username: normalizeUsername(input.username),
    email: input.email.toLowerCase().trim(),
    fullName: input.fullName,
    role: input.role,
    isActive: input.isActive ?? true,
    passwordHash,
  });
  return toPublic(created);
}

export async function createAdminUserAdmin(
  rawInput: unknown,
): Promise<{ ok: true; item: PublicAdminUser } | { ok: false; error: string; status: 400 | 409 }> {
  const parsed = upsertAdminUserInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Dữ liệu tài khoản không hợp lệ.",
      status: 400,
    };
  }
  if (!parsed.data.password) {
    return { ok: false, error: "Vui lòng nhập mật khẩu (tối thiểu 8 ký tự).", status: 400 };
  }
  const repo = getAdminUserRepo();
  const email = parsed.data.email.toLowerCase().trim();
  const username = normalizeUsername(parsed.data.username);

  if (username) {
    const existingUsername = await repo.findByUsername(username);
    if (existingUsername) {
      return { ok: false, error: `Tên đăng nhập "${username}" đã được sử dụng.`, status: 409 };
    }
  }
  const existing = await repo.findByEmail(email);
  if (existing) {
    return { ok: false, error: `Email "${email}" đã được sử dụng.`, status: 409 };
  }
  const created = await createAdminUserAccount({
    username,
    email,
    fullName: parsed.data.fullName,
    role: parsed.data.role,
    password: parsed.data.password,
    isActive: parsed.data.isActive,
  });
  return { ok: true, item: created };
}

export async function updateAdminUserAdmin(
  id: string,
  rawPatch: unknown,
  actorId: string,
): Promise<{ ok: true; item: PublicAdminUser } | { ok: false; error: string; status: 400 | 404 | 409 }> {
  const parsed = updateAdminUserPatchSchema.safeParse(rawPatch);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Dữ liệu cập nhật không hợp lệ.",
      status: 400,
    };
  }
  const repo = getAdminUserRepo();
  const current = await repo.findById(id);
  if (!current) return { ok: false, error: "Không tìm thấy tài khoản.", status: 404 };

  const data = parsed.data;
  if (id === actorId) {
    if (data.isActive === false) {
      return { ok: false, error: "Bạn không thể tự khóa tài khoản của chính mình.", status: 400 };
    }
    if (data.role !== undefined && data.role !== current.role) {
      return { ok: false, error: "Bạn không thể tự thay đổi quyền của chính mình.", status: 400 };
    }
  }

  const demotingSuperAdmin =
    current.role === "super_admin" &&
    current.isActive &&
    ((data.role !== undefined && data.role !== "super_admin") || data.isActive === false);
  if (demotingSuperAdmin) {
    const all = await repo.findAll();
    const otherActiveAdmins = all.filter(
      (u) => u.id !== id && u.role === "super_admin" && u.isActive,
    );
    if (otherActiveAdmins.length === 0) {
      return {
        ok: false,
        error: "Không thể khóa hoặc hạ quyền Quản trị viên đang hoạt động cuối cùng.",
        status: 400,
      };
    }
  }

  const patch: Parameters<typeof repo.update>[1] = {};
  if (data.username !== undefined) {
    const nextUsername = normalizeUsername(data.username);
    if (nextUsername && nextUsername !== (current.username ?? "").toLowerCase()) {
      const conflict = await repo.findByUsername(nextUsername);
      if (conflict && conflict.id !== id) {
        return { ok: false, error: `Tên đăng nhập "${nextUsername}" đã được sử dụng.`, status: 409 };
      }
    }
    patch.username = nextUsername;
  }
  if (data.fullName !== undefined) patch.fullName = data.fullName;
  if (data.role !== undefined) patch.role = data.role;
  if (data.isActive !== undefined) patch.isActive = data.isActive;
  if (data.password) patch.passwordHash = await hashAdminPassword(data.password);

  const updated = await repo.update(id, patch);
  if (!updated) return { ok: false, error: "Không tìm thấy tài khoản.", status: 404 };
  return { ok: true, item: toPublic(updated) };
}

export async function deleteAdminUserAdmin(
  id: string,
  actorId: string,
): Promise<{ ok: true } | { ok: false; error: string; status: 400 | 404 }> {
  if (id === actorId) {
    return { ok: false, error: "Bạn không thể tự xóa tài khoản của chính mình.", status: 400 };
  }
  const repo = getAdminUserRepo();
  const current = await repo.findById(id);
  if (!current) return { ok: false, error: "Không tìm thấy tài khoản.", status: 404 };

  if (current.role === "super_admin" && current.isActive) {
    const all = await repo.findAll();
    const otherActiveAdmins = all.filter(
      (u) => u.id !== id && u.role === "super_admin" && u.isActive,
    );
    if (otherActiveAdmins.length === 0) {
      return {
        ok: false,
        error: "Không thể xóa Quản trị viên đang hoạt động cuối cùng.",
        status: 400,
      };
    }
  }

  await repo.delete(id);
  return { ok: true };
}
