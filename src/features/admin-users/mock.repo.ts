import "server-only";
import crypto from "node:crypto";
import type { AdminUser } from "./schema";
import type { AdminUserRepository } from "./repository";

/**
 * In-memory mock repository for governance/unit tests only.
 * Zero default passwords or backdoor admin accounts are ever seeded.
 */
const memoryUsers: AdminUser[] = [];

export const mockAdminUserRepo: AdminUserRepository = {
  async findAll() {
    return [...memoryUsers];
  },
  async findById(id) {
    return memoryUsers.find((u) => u.id === id) ?? null;
  },
  async findByEmail(email) {
    const clean = email.toLowerCase().trim();
    return memoryUsers.find((u) => u.email.toLowerCase() === clean) ?? null;
  },
  async findAllByEmail(email) {
    const clean = email.toLowerCase().trim();
    return memoryUsers.filter((u) => u.email.toLowerCase() === clean);
  },
  async findByUsername(username) {
    const clean = username.toLowerCase().trim();
    if (!clean) return null;
    return memoryUsers.find((u) => (u.username ?? "").toLowerCase() === clean) ?? null;
  },
  async create(input) {
    const now = new Date().toISOString();
    const user: AdminUser = {
      id: `adm-${crypto.randomUUID()}`,
      username: input.username ? input.username.toLowerCase().trim() : null,
      email: input.email.toLowerCase().trim(),
      fullName: input.fullName,
      passwordHash: input.passwordHash,
      role: input.role,
      isActive: input.isActive,
      lastLoginAt: null,
      createdAt: now,
      updatedAt: now,
    };
    memoryUsers.push(user);
    return user;
  },
  async update(id, patch) {
    const idx = memoryUsers.findIndex((u) => u.id === id);
    if (idx === -1) return null;
    const next: AdminUser = {
      ...memoryUsers[idx],
      ...patch,
      username:
        patch.username !== undefined
          ? patch.username
            ? patch.username.toLowerCase().trim()
            : null
          : memoryUsers[idx].username,
      updatedAt: new Date().toISOString(),
    };
    memoryUsers[idx] = next;
    return next;
  },
  async delete(id) {
    const idx = memoryUsers.findIndex((u) => u.id === id);
    if (idx === -1) return false;
    memoryUsers.splice(idx, 1);
    return true;
  },
};
