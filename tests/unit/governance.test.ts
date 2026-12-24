import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import tailwindConfig from "../../tailwind.config";
import { parseServerEnv } from "@/lib/env";
import {
  compareByPriorityAndRecency,
  normalizeVietnameseSearch,
} from "@/lib/types";

const ROOT_DIR = path.resolve(__dirname, "../..");
const SRC_DIR = path.join(ROOT_DIR, "src");

function collectSourceFiles(dir: string, exts = [".ts", ".tsx"]): string[] {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const results: string[] = [];

  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectSourceFiles(full, exts));
    } else if (entry.isFile() && exts.includes(path.extname(entry.name))) {
      results.push(full);
    }
  }

  return results;
}

describe("Consoft Web (CIC) Governance, Architecture & Design Tokens Gate", () => {
  describe("1. CIC Brand Tokens, Fonts & Since-1990 Logo", () => {
    it("defines exact CIC colors from cic-web in tailwind.config.ts", () => {
      const colors = tailwindConfig.theme?.extend?.colors as Record<
        string,
        Record<string, string>
      >;
      expect(colors.brand.primary).toBe("#EA580C");
      expect(colors.brand["primary-hover"]).toBe("#C2410C");
      expect(colors.brand.navy).toBe("#0B1B36");
      expect(colors.brand.footer).toBe("#060F20");
      expect(colors.surface.soft).toBe("#F8FAFC");
      expect(colors.surface.editorial).toBe("#F1F5F9");
      expect(colors.ink.primary).toBe("#0F172A");
      expect(colors.ink.body).toBe("#475569");
      expect(colors.ink.muted).toBe("#64748B");
      expect(colors.line.DEFAULT).toBe("#E2E8F0");
      expect(colors.line.input).toBe("#CBD5E1");
    });

    it("loads Noto Sans local font files and ships CIC Since 1990 logo", () => {
      const layoutContent = fs.readFileSync(
        path.join(SRC_DIR, "app/layout.tsx"),
        "utf-8",
      );
      expect(layoutContent).toContain("next/font/local");
      expect(layoutContent).toContain("NotoSans-Regular.ttf");
      expect(layoutContent).toContain("NotoSans-Bold.ttf");
      expect(
        fs.existsSync(path.join(SRC_DIR, "app/fonts/NotoSans-Regular.ttf")),
      ).toBe(true);
      expect(
        fs.existsSync(path.join(SRC_DIR, "app/fonts/NotoSans-Bold.ttf")),
      ).toBe(true);
      expect(
        fs.existsSync(
          path.join(ROOT_DIR, "public/assets/cic-logo-since-1990.png"),
        ),
      ).toBe(true);
      expect(
        fs.existsSync(path.join(ROOT_DIR, "public/assets/favicon.ico")),
      ).toBe(true);
    });
  });

  describe("2. File Size, Import Boundaries & Zero-Hardcode Rules", () => {
    const allSrcFiles = collectSourceFiles(SRC_DIR, [".ts", ".tsx"]);
    const uiFiles = [
      ...collectSourceFiles(path.join(SRC_DIR, "app"), [".ts", ".tsx"]),
      ...collectSourceFiles(path.join(SRC_DIR, "components"), [".ts", ".tsx"]),
    ];

    it("enforces hard limit <= 450 lines per .ts/.tsx file in src/**", () => {
      const violations: string[] = [];
      for (const file of allSrcFiles) {
        const lines = fs.readFileSync(file, "utf-8").split(/\r?\n/).length;
        if (lines > 450) {
          violations.push(`${path.relative(ROOT_DIR, file)} (${lines} lines)`);
        }
      }
      expect(violations).toEqual([]);
    });

    it("forbids UI layer from importing mock.repo, db.repo, mocks/data, or @supabase/supabase-js directly", () => {
      const violations: string[] = [];
      const forbiddenImportRegex =
        /from\s+["'][^"']*(?:mock\.repo|db\.repo|mocks\/data|@supabase\/supabase-js)[^"']*["']/;

      for (const file of uiFiles) {
        const content = fs.readFileSync(file, "utf-8");
        if (forbiddenImportRegex.test(content)) {
          violations.push(path.relative(ROOT_DIR, file));
        }
      }
      expect(violations).toEqual([]);
    });

    it("forbids hardcoded contact phone/email, browser confirm/alert, and hardcoded CIC hex in .tsx files", () => {
      const tsxFiles = collectSourceFiles(SRC_DIR, [".tsx"]);
      const violations: string[] = [];

      for (const file of tsxFiles) {
        const rel = path.relative(ROOT_DIR, file).replace(/\\/g, "/");
        const content = fs.readFileSync(file, "utf-8");

        if (/085\s*999\s*9698|cic\.dcs@cic\.com\.vn|tuandinh@cic\.com\.vn/i.test(content)) {
          violations.push(`${rel}: hardcoded phone/email (use siteConfig.contact)`);
        }
        if (/\bwindow\.(?:confirm|alert|prompt)\s*\(/.test(content)) {
          violations.push(`${rel}: forbidden window.confirm/alert/prompt`);
        }
        if (
          /(?:bg|text|border|ring)-\[#(?:ea580c|c2410c|0b1b36|060f20|f8fafc|e2e8f0)\]/i.test(
            content,
          )
        ) {
          violations.push(`${rel}: hardcoded hex utility instead of Tailwind token`);
        }
      }
      expect(violations).toEqual([]);
    });

    it("enforces requireAdminApiAuth on every Admin API route handler when present", () => {
      const adminApiDir = path.join(SRC_DIR, "app/api/admin");
      const routeFiles = collectSourceFiles(adminApiDir, [".ts"]).filter((f) =>
        f.endsWith("route.ts"),
      );
      const violations: string[] = [];

      for (const file of routeFiles) {
        const rel = path.relative(ROOT_DIR, file).replace(/\\/g, "/");
        if (rel.includes("/api/admin/auth/login/")) continue;
        const content = fs.readFileSync(file, "utf-8");
        if (!content.includes("requireAdminApiAuth")) {
          violations.push(`${rel}: missing mandatory requireAdminApiAuth() guard`);
        }
      }
      expect(violations).toEqual([]);
    });

    it("enforces requireServerAdminRole on every restricted /admin/(workspace) SSR page", () => {
      const workspaceDir = path.join(SRC_DIR, "app/admin/(workspace)");
      const pageFiles = collectSourceFiles(workspaceDir, [".tsx"]).filter((f) =>
        f.endsWith("page.tsx"),
      );
      const salesAccessiblePages = new Set([
        "src/app/admin/(workspace)/page.tsx",
        "src/app/admin/(workspace)/leads/page.tsx",
      ]);
      const violations: string[] = [];

      for (const file of pageFiles) {
        const rel = path.relative(ROOT_DIR, file).replace(/\\/g, "/");
        if (salesAccessiblePages.has(rel)) continue;
        const content = fs.readFileSync(file, "utf-8");
        if (!content.includes("requireServerAdminRole(")) {
          violations.push(`${rel}: missing mandatory requireServerAdminRole() SSR guard`);
        }
      }
      expect(violations).toEqual([]);
    });
  });

  describe("3. Core Shared Utilities & Production Env Guard", () => {
    it("defaults database schema to isolated consoft_web and blocks unsafe production DB config", () => {
      const devEnv = parseServerEnv({ NODE_ENV: "development" });
      expect(devEnv.SUPABASE_DB_SCHEMA).toBe("consoft_web");
      expect(devEnv.SUPABASE_STORAGE_BUCKET).toBe("consoft-media");

      expect(() =>
        parseServerEnv({
          NODE_ENV: "production",
          DATA_SOURCE: "db",
        }),
      ).toThrow(/SUPABASE_URL/);

      expect(() =>
        parseServerEnv({
          NODE_ENV: "production",
          DATA_SOURCE: "db",
          SUPABASE_URL: "https://example.supabase.co",
          SUPABASE_SERVICE_ROLE_KEY: "service-key",
          ADMIN_SESSION_SECRET: "too-short",
        }),
      ).toThrow(/ADMIN_SESSION_SECRET/);
    });

    it("normalizes Vietnamese search strings and sorts deterministically", () => {
      expect(normalizeVietnameseSearch("Phần mềm Địa kỹ thuật & Kết cấu")).toBe(
        "phan mem dia ky thuat & ket cau",
      );

      const items = [
        { id: "old-1", sortOrder: 1, updatedAt: "2026-11-01T00:00:00Z" },
        { id: "new-1", sortOrder: 1, updatedAt: "2026-12-21T00:00:00Z" },
        { id: "second", sortOrder: 2, updatedAt: "2026-12-21T00:00:00Z" },
      ];
      expect(
        [...items].sort(compareByPriorityAndRecency).map((x) => x.id),
      ).toEqual(["new-1", "old-1", "second"]);
    });
  });

  describe("4. Mandatory Governance Documentation Presence Check", () => {
    const requiredDocs = [
      "AGENTS.md",
      "CHANGELOG.md",
      ".agent/rules/01-project.md",
      ".agent/rules/02-architecture.md",
      ".agent/rules/03-code-style.md",
      ".agent/rules/04-do-and-dont.md",
      ".agent/rules/05-security-and-cms.md",
      ".agent/workflows/before-commit.md",
      "docs/00-bat-dau-tu-day.md",
      "docs/01-sitemap.md",
      "docs/02-data-model.md",
      "docs/03-kien-truc.md",
      "docs/04-task-board.md",
      "docs/05-quyet-dinh.md",
      "docs/06-chuc-nang-he-thong.md",
      "docs/07-nhat-ky-lam-viec.md",
      "docs/08-security-and-seo-roadmap.md",
      "docs/11-nhat-ky-update-production.md",
      "docs/cms/01-cms-overview-and-modules.md",
      "docs/superpowers/plans/2026-12-21-phase-2-storefront-mockup-plan.md",
    ];

    it("verifies all mandatory governance, DB, CMS, plan, and log files exist", () => {
      const missing = requiredDocs.filter(
        (rel) => !fs.existsSync(path.join(ROOT_DIR, rel)),
      );
      expect(missing).toEqual([]);
    });
  });
});
