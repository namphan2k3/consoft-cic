import "server-only";
import fs from "node:fs";
import path from "node:path";

const cache = new Map<string, unknown>();

/**
 * Load and cache a JSON mock dataset from `src/mocks/data/<filename>` via fs
 * (avoids bundling tens of megabytes of rich HTML into Webpack chunks).
 */
export function loadMockJson<T>(filename: string, parse: (raw: unknown) => T): T {
  const key = filename;
  if (cache.has(key)) {
    return cache.get(key) as T;
  }
  const fullPath = path.join(process.cwd(), "src", "mocks", "data", filename);
  const raw = JSON.parse(fs.readFileSync(fullPath, "utf-8")) as unknown;
  const parsed = parse(raw);
  cache.set(key, parsed);
  return parsed;
}
