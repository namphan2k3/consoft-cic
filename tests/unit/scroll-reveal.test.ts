import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { computeStaggerDelay } from "@/lib/motion";

const ROOT_DIR = path.resolve(__dirname, "../..");

describe("ScrollReveal & subtle storefront entrance motion", () => {
  it("computes deterministic column-wrapped stagger delays with max cap", () => {
    expect(computeStaggerDelay(0, 3, 55)).toBe(0);
    expect(computeStaggerDelay(1, 3, 55)).toBe(55);
    expect(computeStaggerDelay(2, 3, 55)).toBe(110);
    expect(computeStaggerDelay(3, 3, 55)).toBe(0);
    expect(computeStaggerDelay(4, 3, 55)).toBe(55);
    expect(computeStaggerDelay(5, 6, 60, 200)).toBe(200);
    expect(computeStaggerDelay(-2, 3, 55)).toBe(0);
  });

  it("defines GPU reveal classes, page-enter animation, and reduced-motion override in globals.css", () => {
    const css = fs.readFileSync(path.join(ROOT_DIR, "src/app/globals.css"), "utf-8");
    expect(css).toContain("@keyframes cic-page-enter");
    expect(css).toContain(".animate-page-enter");
    expect(css).toContain(".cic-reveal");
    expect(css).toContain('.cic-reveal[data-reveal="pending"]');
    expect(css).toContain('.cic-reveal[data-reveal="visible"]');
    expect(css).toContain("prefers-reduced-motion: reduce");
    expect(css).toContain("opacity: 1 !important;");
  });

  it("never mounts ScrollReveal inside CMS /admin pages or components", () => {
    const adminDirs = [
      path.join(ROOT_DIR, "src/app/admin"),
      path.join(ROOT_DIR, "src/components/admin"),
    ];
    const checkDir = (dir: string): string[] => {
      if (!fs.existsSync(dir)) return [];
      const hits: string[] = [];
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) hits.push(...checkDir(full));
        else if (/\.(ts|tsx)$/.test(entry.name)) {
          const text = fs.readFileSync(full, "utf-8");
          if (text.includes("ScrollReveal")) {
            hits.push(path.relative(ROOT_DIR, full));
          }
        }
      }
      return hits;
    };
    expect(adminDirs.flatMap(checkDir)).toEqual([]);
  });
});
