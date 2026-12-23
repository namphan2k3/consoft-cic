import { z } from "zod";
import { contentStatusSchema } from "@/lib/types";

export const mediaAssetSchema = z.object({
  id: z.string(),
  objectPath: z.string().min(1),
  legacyPath: z.string().default(""),
  bucket: z.string().default("consoft-media"),
  mimeType: z.string().default("application/octet-stream"),
  sizeBytes: z.number().int().min(0).default(0),
  sha256: z.string().default(""),
  status: contentStatusSchema.default("published"),
  createdAt: z.string().default(""),
  publicUrl: z.string().default(""),
});

export const legacyMediaItemSchema = z.object({
  folder: z.string(),
  filename: z.string(),
  publicUrl: z.string(),
  sizeBytes: z.number().int().min(0),
});

export type MediaAsset = z.infer<typeof mediaAssetSchema>;
export type LegacyMediaItem = z.infer<typeof legacyMediaItemSchema>;
