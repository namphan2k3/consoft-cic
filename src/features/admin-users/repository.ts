import type { AdminUser, UpsertAdminUserInput } from "./schema";

export interface AdminUserRepository {
  findAll(): Promise<AdminUser[]>;
  findById(id: string): Promise<AdminUser | null>;
  findByEmail(email: string): Promise<AdminUser | null>;
  create(input: Omit<UpsertAdminUserInput, "password"> & { passwordHash: string }): Promise<AdminUser>;
  update(
    id: string,
    patch: Partial<Omit<UpsertAdminUserInput, "password"> & { passwordHash: string; lastLoginAt: string }>,
  ): Promise<AdminUser | null>;
  delete(id: string): Promise<boolean>;
}
