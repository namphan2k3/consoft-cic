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

export const productEnDataSchema = z.object({
  name: z.string().default(""),
  shortFeature: z.string().default(""),
  descriptionHtml: z.string().default(""),
  systemConfigHtml: z.string().default(""),
  documents: z.array(productDocumentSchema).default([]),
  seo: seoMetaSchema.default({}),
});

export const productFeatureEnDataSchema = z.object({
  title: z.string().default(""),
  contentHtml: z.string().default(""),
});

export const createProductInputSchema = z.object({
  name: z.string().trim().min(2, "Vui lòng nhập tên sản phẩm.").max(220),
  slug: z.string().trim().max(240).optional(),
  categoryId: z.string().trim().nullable().optional(),
  categorySlug: z.string().trim().max(200).optional(),
  code: z.string().trim().max(80).default(""),
  shortFeature: z.string().trim().max(600).default(""),
  descriptionHtml: z.string().max(400_000).default(""),
  systemConfigHtml: z.string().max(200_000).default(""),
  videoEmbedHtml: z.string().max(10_000).default(""),
  bannerUrl: z.string().trim().max(500).default(""),
  imageUrl: z.string().trim().max(500).default(""),
  documents: z.array(productDocumentSchema).default([]),
  downloadFile: z.string().trim().max(500).default(""),
  isFeaturedHome: z.boolean().default(false),
  sortOrder: z.number().int().min(0).max(9999).default(100),
  status: contentStatusSchema.default("published"),
  seo: seoMetaSchema.default({}),
  enData: productEnDataSchema.default({}),
});

export const updateProductInputSchema = createProductInputSchema.partial();

export const createProductFeatureInputSchema = z.object({
  title: z.string().trim().min(2, "Vui lòng nhập tiêu đề tính năng.").max(220),
  slug: z.string().trim().max(220).optional(),
  contentHtml: z.string().max(300_000).default(""),
  iconUrl: z.string().trim().max(500).default(""),
  subTabs: z.array(productSubTabSchema).default([]),
  sortOrder: z.number().int().min(0).max(9999).default(100),
  status: contentStatusSchema.default("published"),
  enData: productFeatureEnDataSchema.default({}),
});

export const updateProductFeatureInputSchema = createProductFeatureInputSchema.partial();

export type Product = z.infer<typeof productSchema>;
export type ProductFeature = z.infer<typeof productFeatureSchema>;
export type ProductDocument = z.infer<typeof productDocumentSchema>;
export type ProductSubTab = z.infer<typeof productSubTabSchema>;
export type CreateProductInput = z.infer<typeof createProductInputSchema>;
export type UpdateProductInput = z.infer<typeof updateProductInputSchema>;
export type CreateProductFeatureInput = z.infer<typeof createProductFeatureInputSchema>;
export type UpdateProductFeatureInput = z.infer<typeof updateProductFeatureInputSchema>;
