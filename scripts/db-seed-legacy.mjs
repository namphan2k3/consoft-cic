import fs from "node:fs";
import path from "node:path";
import pg from "pg";

const ROOT = process.cwd();
const MOCK_DIR = path.join(ROOT, "src", "mocks", "data");
const DRY_RUN = process.argv.includes("--dry-run");

function loadEnvLocal() {
  const envPath = path.join(ROOT, ".env.local");
  if (!fs.existsSync(envPath)) return;
  for (const rawLine of fs.readFileSync(envPath, "utf-8").split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq <= 0) continue;
    const key = line.slice(0, eq).trim();
    const val = line.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

function readJson(filename) {
  return JSON.parse(fs.readFileSync(path.join(MOCK_DIR, filename), "utf-8"));
}

function parseLegacyTimestamp(raw) {
  const s = String(raw ?? "").trim();
  const vnMatch = s.match(/^(\d{2}):(\d{2}):(\d{2})\s+(\d{2})-(\d{2})-(\d{4})$/);
  if (vnMatch) {
    const [, hh, mm, ss, dd, mo, yyyy] = vnMatch;
    const d = new Date(`${yyyy}-${mo}-${dd}T${hh}:${mm}:${ss}+07:00`);
    if (!Number.isNaN(d.getTime())) return d.toISOString();
  }
  const parsed = new Date(s);
  if (s && !Number.isNaN(parsed.getTime())) return parsed.toISOString();
  return new Date().toISOString();
}

function topoSortByParent(rows) {
  const byId = new Map(rows.map((r) => [String(r.id), r]));
  const remaining = [...rows];
  const ordered = [];
  const placed = new Set();

  let progressed = true;
  while (remaining.length > 0 && progressed) {
    progressed = false;
    for (let i = remaining.length - 1; i >= 0; i--) {
      const item = remaining[i];
      const pid = item.parentId ? String(item.parentId) : null;
      if (!pid || !byId.has(pid) || placed.has(pid)) {
        ordered.push(item);
        placed.add(String(item.id));
        remaining.splice(i, 1);
        progressed = true;
      }
    }
  }
  return [...ordered, ...remaining];
}

async function upsertRow(client, schema, table, conflictCol, record) {
  const cols = Object.keys(record);
  const values = cols.map((c) => record[c]);
  const placeholders = cols.map((_, i) => `$${i + 1}`).join(", ");
  const colSql = cols.map((c) => `"${c}"`).join(", ");
  const updateSql = cols
    .filter((c) => c !== conflictCol)
    .map((c) => `"${c}" = EXCLUDED."${c}"`)
    .join(", ");
  const sql = `INSERT INTO "${schema}"."${table}" (${colSql}) VALUES (${placeholders}) ON CONFLICT ("${conflictCol}") DO UPDATE SET ${updateSql}`;
  await client.query(sql, values);
}

async function main() {
  loadEnvLocal();
  const schema = process.env.SUPABASE_DB_SCHEMA || "consoft_web";
  if (!/^[a-z_][a-z0-9_]*$/.test(schema)) {
    throw new Error(`Invalid SUPABASE_DB_SCHEMA: ${schema}`);
  }

  const categories = topoSortByParent(readJson("categories.json"));
  const categoryIds = new Set(categories.map((c) => String(c.id)));

  const rawProducts = readJson("products.json");
  const productIds = new Set(rawProducts.map((p) => String(p.id)));
  const orphanProducts = rawProducts.filter(
    (p) => !categoryIds.has(String(p.categoryId)),
  );

  const rawFeatures = readJson("product-features.json");
  const validFeatures = rawFeatures.filter((f) => productIds.has(String(f.productId)));
  const orphanFeaturesCount = rawFeatures.length - validFeatures.length;

  const articleCategories = topoSortByParent(readJson("article-categories.json"));
  const acatIds = new Set(articleCategories.map((c) => String(c.id)));
  const articles = readJson("articles.json");
  const pages = readJson("pages.json");
  const banners = readJson("banners.json");
  const partners = readJson("partners.json");
  const supports = readJson("supports.json");
  const settings = readJson("settings.json");
  const leads = readJson("leads.json");
  const redirects = readJson("redirects.json");

  console.log(`[db:seed:legacy] Plan for schema "${schema}":`);
  console.log(`  categories         : ${categories.length}`);
  console.log(`  products           : ${rawProducts.length} (category_id -> NULL for ${orphanProducts.length} draft orphan(s))`);
  console.log(`  product_features   : ${validFeatures.length} (skipped ${orphanFeaturesCount} orphan feature(s))`);
  console.log(`  article_categories : ${articleCategories.length}`);
  console.log(`  articles           : ${articles.length}`);
  console.log(`  pages              : ${pages.length}`);
  console.log(`  banners            : ${banners.length}`);
  console.log(`  partners           : ${partners.length}`);
  console.log(`  supports           : ${supports.length}`);
  console.log(`  site_settings      : 1 (key='general')`);
  console.log(`  leads              : ${leads.length}`);
  console.log(`  redirects          : ${redirects.length}`);

  if (DRY_RUN) {
    console.log("[db:seed:legacy] DRY RUN complete. No database changes made.");
    return;
  }

  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (!databaseUrl) {
    throw new Error(
      "[db:seed:legacy] DATABASE_URL is not set. Add it to .env.local before seeding.",
    );
  }

  const client = new pg.Client({ connectionString: databaseUrl });
  await client.connect();
  try {
    await client.query("BEGIN");

    for (const c of categories) {
      await upsertRow(client, schema, "categories", "id", {
        id: String(c.id),
        legacy_id: c.legacyId ?? null,
        parent_id: c.parentId && categoryIds.has(String(c.parentId)) ? String(c.parentId) : null,
        slug: c.slug,
        name: c.name,
        summary: c.summary ?? "",
        description_html: c.descriptionHtml ?? "",
        banner_url: c.bannerUrl ?? "",
        show_products_in_menu: Boolean(c.showProductsInMenu),
        show_home: Boolean(c.showHome),
        sort_order: c.sortOrder ?? 999,
        status: c.status ?? "published",
        seo_title: c.seo?.title ?? "",
        seo_description: c.seo?.description ?? "",
        seo_keywords: c.seo?.keywords ?? "",
        en_status: c.enStatus ?? "none",
        en_data: JSON.stringify(c.enData ?? {}),
      });
    }

    for (const p of rawProducts) {
      await upsertRow(client, schema, "products", "id", {
        id: String(p.id),
        legacy_id: p.legacyId ?? null,
        category_id: categoryIds.has(String(p.categoryId)) ? String(p.categoryId) : null,
        category_slug: p.categorySlug ?? "sp-khac",
        code: p.code ?? "",
        slug: p.slug,
        name: p.name,
        short_feature: p.shortFeature ?? "",
        description_html: p.descriptionHtml ?? "",
        system_config_html: p.systemConfigHtml ?? "",
        video_embed_html: p.videoEmbedHtml ?? "",
        banner_url: p.bannerUrl ?? "",
        image_url: p.imageUrl ?? "",
        documents_json: JSON.stringify(p.documents ?? []),
        download_file: p.downloadFile ?? "",
        is_featured_home: Boolean(p.isFeaturedHome),
        sort_order: p.sortOrder ?? 999,
        status: p.status ?? "published",
        seo_title: p.seo?.title ?? "",
        seo_description: p.seo?.description ?? "",
        seo_keywords: p.seo?.keywords ?? "",
        en_status: p.enStatus ?? "none",
        en_data: JSON.stringify(p.enData ?? {}),
      });
    }

    for (const f of validFeatures) {
      await upsertRow(client, schema, "product_features", "id", {
        id: String(f.id),
        legacy_id: f.legacyId ?? null,
        product_id: String(f.productId),
        slug: f.slug,
        title: f.title,
        content_html: f.contentHtml ?? "",
        icon_url: f.iconUrl ?? "",
        sub_tabs_json: JSON.stringify(f.subTabs ?? []),
        sort_order: f.sortOrder ?? 999,
        status: f.status ?? "published",
        en_status: f.enStatus ?? "none",
        en_data: JSON.stringify(f.enData ?? {}),
      });
    }

    for (const ac of articleCategories) {
      await upsertRow(client, schema, "article_categories", "id", {
        id: String(ac.id),
        legacy_id: ac.legacyId ?? null,
        parent_id: ac.parentId && acatIds.has(String(ac.parentId)) ? String(ac.parentId) : null,
        slug: ac.slug,
        name: ac.name,
        is_news_root: Boolean(ac.isNewsRoot),
        sort_order: ac.sortOrder ?? 999,
        status: ac.status ?? "published",
        seo_title: ac.seo?.title ?? "",
        seo_description: ac.seo?.description ?? "",
        seo_keywords: ac.seo?.keywords ?? "",
        en_status: ac.enStatus ?? "none",
        en_data: JSON.stringify(ac.enData ?? {}),
      });
    }

    for (const a of articles) {
      await upsertRow(client, schema, "articles", "id", {
        id: String(a.id),
        legacy_id: a.legacyId ?? null,
        category_id: acatIds.has(String(a.categoryId)) ? String(a.categoryId) : null,
        category_slug: a.categorySlug ?? "tin-tuc",
        slug: a.slug,
        title: a.title,
        sapo: a.sapo ?? "",
        content_html: a.contentHtml ?? "",
        image_url: a.imageUrl ?? "",
        sort_order: a.sortOrder ?? 999,
        status: a.status ?? "published",
        published_at: a.publishedAt ?? "",
        seo_title: a.seo?.title ?? "",
        seo_description: a.seo?.description ?? "",
        seo_keywords: a.seo?.keywords ?? "",
        en_status: a.enStatus ?? "none",
        en_data: JSON.stringify(a.enData ?? {}),
      });
    }

    for (const pgItem of pages) {
      await upsertRow(client, schema, "pages", "id", {
        id: String(pgItem.id),
        legacy_id: pgItem.legacyId ?? null,
        slug: pgItem.slug,
        title: pgItem.title,
        content_html: pgItem.contentHtml ?? "",
        extra_json: JSON.stringify(pgItem.extraJson ?? {}),
        status: pgItem.status ?? "published",
        seo_title: pgItem.seo?.title ?? "",
        seo_description: pgItem.seo?.description ?? "",
        seo_keywords: pgItem.seo?.keywords ?? "",
        en_status: pgItem.enStatus ?? "none",
        en_data: JSON.stringify(pgItem.enData ?? {}),
      });
    }

    for (const b of banners) {
      await upsertRow(client, schema, "banners", "id", {
        id: String(b.id),
        legacy_id: b.legacyId ?? null,
        group_key: b.groupKey ?? "hero_slide",
        title: b.title ?? "",
        description: b.description ?? "",
        image_url: b.imageUrl ?? "",
        link_url: b.linkUrl ?? "",
        sort_order: b.sortOrder ?? 999,
        status: b.status ?? "published",
        en_data: JSON.stringify(b.enData ?? {}),
      });
    }

    for (const pr of partners) {
      await upsertRow(client, schema, "partners", "id", {
        id: String(pr.id),
        legacy_id: pr.legacyId ?? null,
        name: pr.name,
        logo_url: pr.logoUrl ?? "",
        website_url: pr.websiteUrl ?? "",
        sort_order: pr.sortOrder ?? 999,
        status: pr.status ?? "published",
      });
    }

    for (const sp of supports) {
      await upsertRow(client, schema, "supports", "id", {
        id: String(sp.id),
        legacy_id: sp.legacyId ?? null,
        full_name: sp.fullName,
        region: sp.region === "south" ? "south" : "north",
        phone: sp.phone ?? "",
        phone_href: sp.phoneHref ?? "",
        email: sp.email ?? "",
        zalo: sp.zalo ?? "",
        sort_order: sp.sortOrder ?? 999,
        status: sp.status ?? "published",
      });
    }

    await upsertRow(client, schema, "site_settings", "key", {
      key: "general",
      value_json: JSON.stringify(settings),
    });

    for (const l of leads) {
      await upsertRow(client, schema, "leads", "id", {
        id: String(l.id),
        legacy_id: l.legacyId ?? null,
        lead_type: l.leadType ?? "contact",
        full_name: l.fullName,
        company: l.company ?? "",
        email: l.email,
        phone: l.phone ?? "",
        address: l.address ?? "",
        subject: l.subject ?? "",
        message: l.message ?? "",
        source_page: l.sourcePage ?? "",
        status: l.status ?? "new",
        created_at: parseLegacyTimestamp(l.createdAt),
      });
    }

    for (let i = 0; i < redirects.length; i++) {
      const r = redirects[i];
      await upsertRow(client, schema, "redirects", "source_path", {
        id: `redir-${i + 1}`,
        source_path: String(r.source).toLowerCase(),
        destination_path: r.destination,
        status_code: 308,
        is_active: true,
      });
    }

    await client.query("COMMIT");
    console.log(`[db:seed:legacy] Seeded schema "${schema}" successfully.`);
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    await client.end();
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
