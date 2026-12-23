import "server-only";
import crypto from "node:crypto";
import { z } from "zod";
import { loadMockJson } from "@/lib/mock-loader";
import {
  productFeatureSchema,
  productSchema,
  type Product,
  type ProductFeature,
} from "./schema";
import type { ProductRepository } from "./repository";

const productsListSchema = z.array(productSchema);
const featuresListSchema = z.array(productFeatureSchema);

let sessionProducts: Product[] | null = null;
let sessionFeatures: ProductFeature[] | null = null;

function getProducts(): Product[] {
  if (!sessionProducts) {
    sessionProducts = loadMockJson("products.json", (raw) =>
      productsListSchema.parse(raw),
    ).map((p) => ({ ...p }));
  }
  return sessionProducts;
}

function getFeatures(): ProductFeature[] {
  if (!sessionFeatures) {
    sessionFeatures = loadMockJson("product-features.json", (raw) =>
      featuresListSchema.parse(raw),
    ).map((f) => ({ ...f }));
  }
  return sessionFeatures;
}

export const mockProductRepo: ProductRepository = {
  async findAll() {
    return [...getProducts()];
  },
  async findById(id: string) {
    return getProducts().find((p) => p.id === id) ?? null;
  },
  async findBySlug(slug: string) {
    return getProducts().find((p) => p.slug === slug) ?? null;
  },
  async create(input) {
    const item = productSchema.parse({
      id: `prod-${crypto.randomUUID()}`,
      legacyId: null,
      categoryId: input.categoryId ?? "0",
      categorySlug: input.categorySlug,
      code: input.code,
      slug: input.slug,
      name: input.name,
      shortFeature: input.shortFeature,
      descriptionHtml: input.descriptionHtml,
      systemConfigHtml: input.systemConfigHtml,
      videoEmbedHtml: input.videoEmbedHtml,
      bannerUrl: input.bannerUrl,
      imageUrl: input.imageUrl,
      documents: input.documents,
      downloadFile: input.downloadFile,
      isFeaturedHome: input.isFeaturedHome,
      sortOrder: input.sortOrder,
      status: input.status,
      seo: input.seo,
      enStatus: input.enStatus,
      enData: input.enData,
    });
    getProducts().push(item);
    return item;
  },
  async update(id, patch) {
    const store = getProducts();
    const idx = store.findIndex((p) => p.id === id);
    if (idx === -1) return null;
    const prev = store[idx];
    const next = productSchema.parse({
      ...prev,
      ...patch,
      categoryId: patch.categoryId === undefined ? prev.categoryId : patch.categoryId ?? "0",
      categorySlug: patch.categorySlug ?? prev.categorySlug,
      documents: patch.documents ?? prev.documents,
      seo: patch.seo ?? prev.seo,
      enData: patch.enData ?? prev.enData,
    });
    store[idx] = next;
    return next;
  },
  async delete(id) {
    const store = getProducts();
    const idx = store.findIndex((p) => p.id === id);
    if (idx === -1) return false;
    store.splice(idx, 1);
    sessionFeatures = getFeatures().filter((f) => f.productId !== id);
    return true;
  },
  async findFeaturesByProductId(productId: string) {
    return getFeatures().filter((f) => f.productId === productId);
  },
  async findFeatureById(featureId: string) {
    return getFeatures().find((f) => f.id === featureId) ?? null;
  },
  async createFeature(productId, input) {
    const item = productFeatureSchema.parse({
      id: `feat-${crypto.randomUUID()}`,
      legacyId: null,
      productId,
      slug: input.slug,
      title: input.title,
      contentHtml: input.contentHtml,
      iconUrl: input.iconUrl,
      subTabs: input.subTabs,
      sortOrder: input.sortOrder,
      status: input.status,
      enStatus: input.enStatus,
      enData: input.enData,
    });
    getFeatures().push(item);
    return item;
  },
  async updateFeature(featureId, patch) {
    const store = getFeatures();
    const idx = store.findIndex((f) => f.id === featureId);
    if (idx === -1) return null;
    const prev = store[idx];
    const next = productFeatureSchema.parse({
      ...prev,
      ...patch,
      subTabs: patch.subTabs ?? prev.subTabs,
      enData: patch.enData ?? prev.enData,
    });
    store[idx] = next;
    return next;
  },
  async deleteFeature(featureId) {
    const store = getFeatures();
    const idx = store.findIndex((f) => f.id === featureId);
    if (idx === -1) return false;
    store.splice(idx, 1);
    return true;
  },
};
