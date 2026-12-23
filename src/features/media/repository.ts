import type { MediaAsset } from "./schema";

export type MediaAssetCreateData = Omit<MediaAsset, "id" | "createdAt" | "publicUrl">;

export interface MediaRepository {
  findAll(): Promise<MediaAsset[]>;
  findById(id: string): Promise<MediaAsset | null>;
  create(input: MediaAssetCreateData): Promise<MediaAsset>;
  delete(id: string): Promise<boolean>;
}
