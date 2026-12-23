import { z } from "zod";
import { contentStatusSchema, enStatusSchema } from "@/lib/types";

export const seoMetaSchema = z.object({
  title: z.string().default(""),
  description: z.string().default(""),
  keywords: z.string().default(""),
});

export const categoryEnDataSchema = z.object({
  name: z.string().default(""),
  summary: z.string().default(""),
  descriptionHtml: z.string().default(""),
  seo: seoMetaSchema.default({}),
});

export const categorySchema = z.object({
  id: z.string(),
  legacyId: z.number().int().nullable().default(null),
  parentId: z.string().nullable().default(null),
  slug: z.string(),
  name: z.string(),
  summary: z.string().default(""),
  descriptionHtml: z.string().default(""),
  bannerUrl: z.string().default(""),
  showProductsInMenu: z.boolean().default(false),
  showHome: z.boolean().default(false),
  sortOrder: z.number().int().default(999),
  status: contentStatusSchema.default("published"),
  seo: seoMetaSchema.default({}),
  enStatus: enStatusSchema.default("none"),
  enData: categoryEnDataSchema.default({}),
});

export const createCategoryInputSchema = z.object({
  name: z.string().trim().min(2, "Vui lòng nhập tên danh mục.").max(180),
  slug: z.string().trim().max(200).optional(),
  parentId: z.string().trim().nullable().optional(),
  summary: z.string().trim().max(1000).default(""),
  descriptionHtml: z.string().max(100_000).default(""),
  bannerUrl: z.string().trim().max(500).default(""),
  showProductsInMenu: z.boolean().default(false),
  showHome: z.boolean().default(false),
  sortOrder: z.number().int().min(0).max(9999).default(100),
  status: contentStatusSchema.default("published"),
  seo: seoMetaSchema.default({}),
  enData: categoryEnDataSchema.default({}),
});

export const updateCategoryInputSchema = createCategoryInputSchema.partial();

export type Category = z.infer<typeof categorySchema>;
export type SeoMeta = z.infer<typeof seoMetaSchema>;
export type CreateCategoryInput = z.infer<typeof createCategoryInputSchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategoryInputSchema>;

export interface MenuProductLink {
  id: string;
  slug: string;
  categorySlug: string;
  name: string;
  nameEn: string;
}

export interface MenuCategoryNode {
  id: string;
  slug: string;
  name: string;
  nameEn: string;
  showProductsInMenu: boolean;
  children: MenuCategoryNode[];
  products: MenuProductLink[];
}
