import { z } from "zod";
import { contentStatusSchema, enStatusSchema } from "@/lib/types";
import { seoMetaSchema } from "@/features/categories/schema";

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
  enData: z
    .object({
      name: z.string().default(""),
      seo: seoMetaSchema.default({}),
    })
    .default({}),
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
  enData: z
    .object({
      title: z.string().default(""),
      sapo: z.string().default(""),
      contentHtml: z.string().default(""),
      seo: seoMetaSchema.default({}),
    })
    .default({}),
});

export type Article = z.infer<typeof articleSchema>;
export type ArticleCategory = z.infer<typeof articleCategorySchema>;
