import "server-only";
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

function getProducts(): Product[] {
  return loadMockJson("products.json", (raw) => productsListSchema.parse(raw));
}

function getFeatures(): ProductFeature[] {
  return loadMockJson("product-features.json", (raw) =>
    featuresListSchema.parse(raw),
  );
}

export const mockProductRepo: ProductRepository = {
  async findAll() {
    return getProducts();
  },
  async findBySlug(slug: string) {
    return getProducts().find((p) => p.slug === slug) ?? null;
  },
  async findFeaturesByProductId(productId: string) {
    return getFeatures().filter((f) => f.productId === productId);
  },
};
