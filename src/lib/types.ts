import { z } from "zod";

/**
 * Simplified publishing lifecycle: only 'draft' and 'published'.
 */
export const contentStatusSchema = z.enum(["draft", "published"]);
export type ContentStatus = z.infer<typeof contentStatusSchema>;

/**
 * Bilingual locale codes supported across storefront routes.
 */
export const localeSchema = z.enum(["vi", "en"]);
export type Locale = z.infer<typeof localeSchema>;

/**
 * English translation review status for content entities.
 */
export const enStatusSchema = z.enum(["none", "legacy_import", "ai_draft", "approved"]);
export type EnStatus = z.infer<typeof enStatusSchema>;

/**
 * 3 header display variants aligned with page groups:
 * - transparent: Absolute overlay on dark hero/banner (Home, Category Hubs)
 * - navy: Solid CIC Navy (#0B1B36) header with white text (News & Training hubs)
 * - light: Solid white header with navy text and bottom border (Details, Contact, 404/Error)
 */
export type HeaderVariant = "transparent" | "navy" | "light";

/**
 * Deterministic 3-tier sort shared across all services:
 * 1. sortOrder ASC
 * 2. updatedAt DESC
 * 3. publishedAt / createdAt DESC
 */
export function compareByPriorityAndRecency<
  T extends {
    sortOrder?: number | null;
    updatedAt?: string | null;
    publishedAt?: string | null;
    createdAt?: string | null;
  },
>(a: T, b: T): number {
  const orderA = a.sortOrder ?? 9999;
  const orderB = b.sortOrder ?? 9999;
  if (orderA !== orderB) {
    return orderA - orderB;
  }

  const updatedA = a.updatedAt ?? "";
  const updatedB = b.updatedAt ?? "";
  if (updatedA !== updatedB) {
    return updatedB.localeCompare(updatedA);
  }

  const createdA = a.publishedAt ?? a.createdAt ?? "";
  const createdB = b.publishedAt ?? b.createdAt ?? "";
  return createdB.localeCompare(createdA);
}

/**
 * Accent-insensitive Vietnamese search normalizer.
 */
export function normalizeVietnameseSearch(value: string): string {
  return value
    .toLocaleLowerCase("vi")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .trim();
}
