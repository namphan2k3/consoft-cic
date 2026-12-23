import type { Banner } from "./schema";

export type BannerCreateData = Omit<Banner, "id" | "legacyId">;
export type BannerUpdateData = Partial<Omit<Banner, "id" | "legacyId">>;

export interface BannerRepository {
  findAll(): Promise<Banner[]>;
  findById(id: string): Promise<Banner | null>;
  create(input: BannerCreateData): Promise<Banner>;
  update(id: string, patch: BannerUpdateData): Promise<Banner | null>;
  delete(id: string): Promise<boolean>;
}
