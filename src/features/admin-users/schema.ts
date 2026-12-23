import { z } from "zod";

export const adminRoleSchema = z.enum(["sales", "editor", "super_admin"]);

export const adminUserSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  fullName: z.string().min(1),
  passwordHash: z.string(),
  role: adminRoleSchema.default("editor"),
  isActive: z.boolean().default(true),
  lastLoginAt: z.string().nullable().default(null),
  createdAt: z.string().default(""),
  updatedAt: z.string().default(""),
});

export const publicAdminUserSchema = adminUserSchema.omit({ passwordHash: true });

export const upsertAdminUserInputSchema = z.object({
  email: z.string().trim().email("Email không hợp lệ.").max(150),
  fullName: z.string().trim().min(2, "Vui lòng nhập họ tên.").max(120),
  role: adminRoleSchema.default("editor"),
  isActive: z.boolean().default(true),
  password: z.string().min(8, "Mật khẩu tối thiểu 8 ký tự.").max(128).optional(),
});

export type AdminUser = z.infer<typeof adminUserSchema>;
export type PublicAdminUser = z.infer<typeof publicAdminUserSchema>;
export type UpsertAdminUserInput = z.infer<typeof upsertAdminUserInputSchema>;
