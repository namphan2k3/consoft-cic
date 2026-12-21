import { z } from "zod";
import { contentStatusSchema, enStatusSchema } from "@/lib/types";
import { seoMetaSchema } from "@/features/categories/schema";

export const pageSchema = z.object({
  id: z.string(),
  legacyId: z.number().int().nullable().default(null),
  slug: z.string(),
  title: z.string(),
  contentHtml: z.string().default(""),
  extraJson: z
    .object({
      hnHtml: z.string().default(""),
      hnHtmlEn: z.string().default(""),
      hcmHtml: z.string().default(""),
      hcmHtmlEn: z.string().default(""),
    })
    .default({}),
  status: contentStatusSchema.default("published"),
  seo: seoMetaSchema.default({}),
  enStatus: enStatusSchema.default("none"),
  enData: z
    .object({
      title: z.string().default(""),
      contentHtml: z.string().default(""),
      seo: seoMetaSchema.default({}),
    })
    .default({}),
});

export type StaticPage = z.infer<typeof pageSchema>;
