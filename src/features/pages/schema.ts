import { z } from "zod";
import { contentStatusSchema, enStatusSchema } from "@/lib/types";
import { seoMetaSchema } from "@/features/categories/schema";

export const pageExtraJsonSchema = z.object({
  hnHtml: z.string().default(""),
  hnHtmlEn: z.string().default(""),
  hcmHtml: z.string().default(""),
  hcmHtmlEn: z.string().default(""),
});

export const pageEnDataSchema = z.object({
  title: z.string().default(""),
  contentHtml: z.string().default(""),
  seo: seoMetaSchema.default({}),
});

export const pageSchema = z.object({
  id: z.string(),
  legacyId: z.number().int().nullable().default(null),
  slug: z.string(),
  title: z.string(),
  contentHtml: z.string().default(""),
  extraJson: pageExtraJsonSchema.default({}),
  status: contentStatusSchema.default("published"),
  seo: seoMetaSchema.default({}),
  enStatus: enStatusSchema.default("none"),
  enData: pageEnDataSchema.default({}),
});

export const createStaticPageInputSchema = z.object({
  title: z.string().trim().min(2, "Vui lòng nhập tiêu đề trang.").max(250),
  slug: z.string().trim().max(200).optional(),
  contentHtml: z.string().max(300_000).default(""),
  extraJson: pageExtraJsonSchema.default({}),
  status: contentStatusSchema.default("published"),
  seo: seoMetaSchema.default({}),
  enData: pageEnDataSchema.default({}),
});

export const updateStaticPageInputSchema = createStaticPageInputSchema.partial();

export type StaticPage = z.infer<typeof pageSchema>;
export type PageExtraJson = z.infer<typeof pageExtraJsonSchema>;
export type CreateStaticPageInput = z.infer<typeof createStaticPageInputSchema>;
export type UpdateStaticPageInput = z.infer<typeof updateStaticPageInputSchema>;
