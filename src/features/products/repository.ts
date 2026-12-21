import type { Product, ProductFeature } from "./schema";

export interface ProductRepository {
  findAll(): Promise<Product[]>;
  findBySlug(slug: string): Promise<Product | null>;
  findFeaturesByProductId(productId: string): Promise<ProductFeature[]>;
}
