import { z } from "zod";

export const officeSchema = z.object({
  title: z.string().default(""),
  titleEn: z.string().default(""),
  address: z.string().default(""),
  addressEn: z.string().default(""),
  telephone: z.string().default(""),
  hotline: z.string().default(""),
  fax: z.string().default(""),
  email: z.string().default(""),
});

export const siteSettingsSchema = z.object({
  siteName: z.string(),
  siteNameEn: z.string().default(""),
  seoTitle: z.string().default(""),
  seoTitleEn: z.string().default(""),
  seoDescription: z.string().default(""),
  seoDescriptionEn: z.string().default(""),
  seoKeywords: z.string().default(""),
  seoKeywordsEn: z.string().default(""),
  hotline: z.string().default(""),
  hotlineSecondary: z.string().default(""),
  telephone: z.string().default(""),
  email: z.string().default(""),
  leadNotificationEmail: z.string().default(""),
  facebookUrl: z.string().default(""),
  youtubeUrl: z.string().default(""),
  zaloUrl: z.string().default(""),
  hnOffice: officeSchema,
  hcmOffice: officeSchema,
});

export type SiteSettings = z.infer<typeof siteSettingsSchema>;
