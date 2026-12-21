import { z } from "zod";
import { contentStatusSchema, enStatusSchema } from "@/lib/types";
import { seoMetaSchema } from "@/features/categories/schema";

export const productDocumentSchema = z.object({
  filename: z.string(),
  url: z.string(),
  type: z.enum(["pdf", "image", "file"]).default("file"),
});

export const productSubTabSchema = z.object({
  title: z.string().default(""),
  imageUrl: z.string().default(""),
  caption: z.string().default(""),
  titleEn: z.string().default(""),
  captionEn: z.string().default(""),
});

export const productFeatureSchema = z.object({
  id: z.string(),
  legacyId: z.number().int().nullable().default(null),
  productId: z.string(),
  slug: z.string(),
  title: z.string(),
  contentHtml: z.string().default(""),
  iconUrl: z.string().default(""),
  subTabs: z.array(productSubTabSchema).default([]),
  sortOrder: z.number().int().default(999),
  status: contentStatusSchema.default("published"),
  enStatus: enStatusSchema.default("none"),
  enData: z
    .object({
      title: z.string().default(""),
      contentHtml: z.string().default(""),
    })
    .default({}),
});

export const productSchema = z.object({
  id: z.string(),
  legacyId: z.number().int().nullable().default(null),
  categoryId: z.string(),
  categorySlug: z.string(),
  code: z.string().default(""),
  slug: z.string(),
  name: z.string(),
  shortFeature: z.string().default(""),
  descriptionHtml: z.string().default(""),
  systemConfigHtml: z.string().default(""),
  videoEmbedHtml: z.string().default(""),
  bannerUrl: z.string().default(""),
  imageUrl: z.string().default(""),
  documents: z.array(productDocumentSchema).default([]),
  downloadFile: z.string().default(""),
  isFeaturedHome: z.boolean().default(false),
  sortOrder: z.number().int().default(999),
  status: contentStatusSchema.default("published"),
  seo: seoMetaSchema.default({}),
  enStatus: enStatusSchema.default("none"),
  enData: z
    .object({
      name: z.string().default(""),
      shortFeature: z.string().default(""),
      descriptionHtml: z.string().default(""),
      systemConfigHtml: z.string().default(""),
      documents: z.array(productDocumentSchema).default([]),
      seo: seoMetaSchema.default({}),
    })
    .default({}),
});

export type Product = z.infer<typeof productSchema>;
export type ProductFeature = z.infer<typeof productFeatureSchema>;
export type ProductDocument = z.infer<typeof productDocumentSchema>;
export type ProductSubTab = z.infer<typeof productSubTabSchema>;
