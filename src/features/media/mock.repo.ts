import "server-only";
import crypto from "node:crypto";
import type { MediaAsset } from "./schema";
import type { MediaRepository } from "./repository";

const sessionAssets: MediaAsset[] = [];

export const mockMediaRepo: MediaRepository = {
  async findAll() {
    return [...sessionAssets];
  },
  async findById(id) {
    return sessionAssets.find((item) => item.id === id) ?? null;
  },
  async create(input) {
    const item: MediaAsset = {
      id: `med-${crypto.randomUUID()}`,
      ...input,
      publicUrl: `/uploads/${input.objectPath}`,
      createdAt: new Date().toISOString(),
    };
    sessionAssets.unshift(item);
    return item;
  },
  async delete(id) {
    const idx = sessionAssets.findIndex((item) => item.id === id);
    if (idx === -1) return false;
    sessionAssets.splice(idx, 1);
    return true;
  },
};
