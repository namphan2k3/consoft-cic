import { z } from "zod";
import { contentStatusSchema, enStatusSchema } from "@/lib/types";
import { seoMetaSchema } from "@/features/categories/schema";

export const articleCategoryEnDataSchema = z.object({
  name: z.string().default(""),
  seo: seoMetaSchema.default({}),
});

export const articleEnDataSchema = z.object({
  title: z.string().default(""),
  sapo: z.string().default(""),
  contentHtml: z.string().default(""),
  seo: seoMetaSchema.default({}),
});

export const articleCategorySchema = z.object({
  id: z.string(),
  legacyId: z.number().int().nullable().default(null),
  parentId: z.string().nullable().default(null),
  slug: z.string(),
  name: z.string(),
  isNewsRoot: z.boolean().default(false),
  sortOrder: z.number().int().default(999),
  status: contentStatusSchema.default("published"),
  seo: seoMetaSchema.default({}),
  enStatus: enStatusSchema.default("none"),
  enData: articleCategoryEnDataSchema.default({}),
});

export const articleSchema = z.object({
  id: z.string(),
  legacyId: z.number().int().nullable().default(null),
  categoryId: z.string(),
  categorySlug: z.string(),
  slug: z.string(),
  title: z.string(),
  sapo: z.string().default(""),
  contentHtml: z.string().default(""),
  imageUrl: z.string().default(""),
  sortOrder: z.number().int().default(999),
  status: contentStatusSchema.default("published"),
  publishedAt: z.string().default(""),
  seo: seoMetaSchema.default({}),
  enStatus: enStatusSchema.default("none"),
  enData: articleEnDataSchema.default({}),
});

export const createArticleCategoryInputSchema = z.object({
  name: z.string().trim().min(2, "Vui lòng nhập tên chuyên mục.").max(180),
  slug: z.string().trim().max(200).optional(),
  parentId: z.string().trim().nullable().optional(),
  isNewsRoot: z.boolean().default(false),
  sortOrder: z.number().int().min(0).max(9999).default(100),
  status: contentStatusSchema.default("published"),
  seo: seoMetaSchema.default({}),
  enData: articleCategoryEnDataSchema.default({}),
});

export const updateArticleCategoryInputSchema = createArticleCategoryInputSchema.partial();

export const createArticleInputSchema = z.object({
  title: z.string().trim().min(2, "Vui lòng nhập tiêu đề bài viết.").max(300),
  slug: z.string().trim().max(300).optional(),
  categoryId: z.string().trim().min(1, "Vui lòng chọn chuyên mục."),
  categorySlug: z.string().trim().max(200).optional(),
  sapo: z.string().trim().max(1500).default(""),
  contentHtml: z.string().max(300_000).default(""),
  imageUrl: z.string().trim().max(500).default(""),
  sortOrder: z.number().int().min(0).max(9999).default(100),
  status: contentStatusSchema.default("published"),
  publishedAt: z.string().trim().max(40).default(""),
  seo: seoMetaSchema.default({}),
  enData: articleEnDataSchema.default({}),
});

export const updateArticleInputSchema = createArticleInputSchema.partial();

export type Article = z.infer<typeof articleSchema>;
export type ArticleCategory = z.infer<typeof articleCategorySchema>;
export type CreateArticleInput = z.infer<typeof createArticleInputSchema>;
export type UpdateArticleInput = z.infer<typeof updateArticleInputSchema>;
export type CreateArticleCategoryInput = z.infer<typeof createArticleCategoryInputSchema>;
export type UpdateArticleCategoryInput = z.infer<typeof updateArticleCategoryInputSchema>;
