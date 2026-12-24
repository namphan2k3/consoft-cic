import "server-only";
import crypto from "node:crypto";
import { getDbAdapter } from "@/lib/db-client";
import { adminUserSchema, type AdminUser } from "./schema";
import type { AdminUserRepository } from "./repository";

function toIso(val: unknown): string {
  if (val instanceof Date) return val.toISOString();
  return String(val ?? "");
}

export function toAdminUser(row: Record<string, unknown>): AdminUser {
  return adminUserSchema.parse({
    id: String(row.id ?? ""),
    username: row.username ? String(row.username) : null,
    email: String(row.email ?? ""),
    fullName: String(row.full_name ?? ""),
    passwordHash: String(row.password_hash ?? ""),
    role: row.role ?? "editor",
    isActive: row.is_active !== false,
    lastLoginAt: row.last_login_at ? toIso(row.last_login_at) : null,
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  });
}

export const dbAdminUserRepo: AdminUserRepository = {
  async findAll() {
    const rows = await getDbAdapter().selectAll("admin_users", {
      orderBy: [{ column: "created_at", ascending: false }],
    });
    return rows.map(toAdminUser);
  },
  async findById(id) {
    const row = await getDbAdapter().selectOne("admin_users", { id });
    return row ? toAdminUser(row) : null;
  },
  async findByEmail(email) {
    const row = await getDbAdapter().selectOne("admin_users", {
      email: email.toLowerCase().trim(),
    });
    return row ? toAdminUser(row) : null;
  },
  async findAllByEmail(email) {
    const rows = await getDbAdapter().selectAll("admin_users", {
      where: { email: email.toLowerCase().trim() },
      orderBy: [{ column: "created_at", ascending: true }],
    });
    return rows.map(toAdminUser);
  },
  async findByUsername(username) {
    const clean = username.toLowerCase().trim();
    if (!clean) return null;
    const row = await getDbAdapter().selectOne("admin_users", { username: clean });
    return row ? toAdminUser(row) : null;
  },
  async create(input) {
    const inserted = await getDbAdapter().insertOne("admin_users", {
      id: `adm-${crypto.randomUUID()}`,
      username: input.username ? input.username.toLowerCase().trim() : null,
      email: input.email.toLowerCase().trim(),
      full_name: input.fullName,
      password_hash: input.passwordHash,
      role: input.role,
      is_active: input.isActive,
    });
    return toAdminUser(inserted);
  },
  async update(id, patch) {
    const values: Record<string, unknown> = {};
    if (patch.username !== undefined) {
      values.username = patch.username ? patch.username.toLowerCase().trim() : null;
    }
    if (patch.email !== undefined) values.email = patch.email.toLowerCase().trim();
    if (patch.fullName !== undefined) values.full_name = patch.fullName;
    if (patch.passwordHash !== undefined) values.password_hash = patch.passwordHash;
    if (patch.role !== undefined) values.role = patch.role;
    if (patch.isActive !== undefined) values.is_active = patch.isActive;
    if (patch.lastLoginAt !== undefined) values.last_login_at = patch.lastLoginAt;
    const updated = await getDbAdapter().updateOne("admin_users", { id }, values);
    return updated ? toAdminUser(updated) : null;
  },
  async delete(id) {
    return getDbAdapter().deleteOne("admin_users", { id });
  },
};
