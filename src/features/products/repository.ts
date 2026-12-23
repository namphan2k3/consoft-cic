import type {
  CreateProductFeatureInput,
  CreateProductInput,
  Product,
  ProductFeature,
  UpdateProductFeatureInput,
  UpdateProductInput,
} from "./schema";

export interface ProductRepository {
  findAll(): Promise<Product[]>;
  findById(id: string): Promise<Product | null>;
  findBySlug(slug: string): Promise<Product | null>;
  create(
    input: CreateProductInput & {
      slug: string;
      categorySlug: string;
      enStatus: Product["enStatus"];
    },
  ): Promise<Product>;
  update(
    id: string,
    patch: UpdateProductInput & { enStatus?: Product["enStatus"] },
  ): Promise<Product | null>;
  delete(id: string): Promise<boolean>;
  findFeaturesByProductId(productId: string): Promise<ProductFeature[]>;
  findFeatureById(featureId: string): Promise<ProductFeature | null>;
  createFeature(
    productId: string,
    input: CreateProductFeatureInput & {
      slug: string;
      enStatus: ProductFeature["enStatus"];
    },
  ): Promise<ProductFeature>;
  updateFeature(
    featureId: string,
    patch: UpdateProductFeatureInput & { enStatus?: ProductFeature["enStatus"] },
  ): Promise<ProductFeature | null>;
  deleteFeature(featureId: string): Promise<boolean>;
}
