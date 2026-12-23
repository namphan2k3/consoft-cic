import "server-only";
import { hashAdminPassword, verifyAdminPassword } from "@/lib/admin-password";
import { getAdminUserRepo } from "@/lib/repo-factory";
import { publicAdminUserSchema, type AdminUser, type PublicAdminUser } from "./schema";

function toPublic(u: AdminUser): PublicAdminUser {
  return publicAdminUserSchema.parse({
    id: u.id,
    email: u.email,
    fullName: u.fullName,
    role: u.role,
    isActive: u.isActive,
    lastLoginAt: u.lastLoginAt,
    createdAt: u.createdAt,
    updatedAt: u.updatedAt,
  });
}

export async function authenticateAdminUser(
  email: string,
  plainPassword: string,
): Promise<PublicAdminUser | null> {
  const repo = getAdminUserRepo();
  const user = await repo.findByEmail(email);
  if (!user || !user.isActive) return null;
  const ok = await verifyAdminPassword(plainPassword, user.passwordHash);
  if (!ok) return null;
  await repo.update(user.id, { lastLoginAt: new Date().toISOString() });
  return toPublic(user);
}

export async function listPublicAdminUsers(): Promise<PublicAdminUser[]> {
  const all = await getAdminUserRepo().findAll();
  return all.map(toPublic);
}

export async function createAdminUserAccount(input: {
  email: string;
  fullName: string;
  role: "sales" | "editor" | "super_admin";
  password: string;
  isActive?: boolean;
}): Promise<PublicAdminUser> {
  const passwordHash = await hashAdminPassword(input.password);
  const created = await getAdminUserRepo().create({
    email: input.email.toLowerCase().trim(),
    fullName: input.fullName,
    role: input.role,
    isActive: input.isActive ?? true,
    passwordHash,
  });
  return toPublic(created);
}
