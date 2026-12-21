import "server-only";
import { z } from "zod";
import { loadMockJson } from "@/lib/mock-loader";
import { bannerSchema, type Banner } from "./schema";
import type { BannerRepository } from "./repository";

const listSchema = z.array(bannerSchema);

export const mockBannerRepo: BannerRepository = {
  async findAll() {
    return loadMockJson("banners.json", (raw) => listSchema.parse(raw));
  },
};
