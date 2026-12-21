import type { Banner } from "./schema";

export interface BannerRepository {
  findAll(): Promise<Banner[]>;
}
