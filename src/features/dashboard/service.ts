import "server-only";
import { getDbAdapter } from "@/lib/db-client";
import { resolveDataSource } from "@/lib/repo-factory";
import { listLeads } from "@/features/leads/service";
import { listPublishedProducts } from "@/features/products/service";
import { listPublishedCategories } from "@/features/categories/service";
import { listNews } from "@/features/articles/service";
import { listActivePartners } from "@/features/partners/service";
import { listRedirects } from "@/features/redirects/service";
import type { Lead } from "@/features/leads/schema";

export interface DashboardMetrics {
  productsTotal: number;
  categoriesTotal: number;
  articlesTotal: number;
  partnersTotal: number;
  redirectsTotal: number;
  leadsTotal: number;
  leadsNew: number;
  leadsProcessing: number;
  recentLeads: Lead[];
}

export async function getDashboardMetrics(): Promise<DashboardMetrics> {
  if (resolveDataSource("LEADS") === "db") {
    const db = getDbAdapter();
    const [
      productsTotal,
      categoriesTotal,
      articlesTotal,
      partnersTotal,
      redirectsTotal,
      leadsTotal,
      leadsNew,
      leadsProcessing,
      recentRows,
    ] = await Promise.all([
      db.count("products"),
      db.count("categories"),
      db.count("articles"),
      db.count("partners"),
      db.count("redirects"),
      db.count("leads"),
      db.count("leads", { status: "new" }),
      db.count("leads", { status: "processing" }),
      db.selectAll("leads", {
        orderBy: [{ column: "created_at", ascending: false }],
        limit: 8,
      }),
    ]);

    const recentLeads: Lead[] = recentRows.map((row) => ({
      id: String(row.id ?? ""),
      legacyId: row.legacy_id != null ? Number(row.legacy_id) : null,
      leadType: (row.lead_type as Lead["leadType"]) ?? "contact",
      fullName: String(row.full_name ?? ""),
      company: String(row.company ?? ""),
      email: String(row.email ?? ""),
      phone: String(row.phone ?? ""),
      address: String(row.address ?? ""),
      subject: String(row.subject ?? ""),
      message: String(row.message ?? ""),
      sourcePage: String(row.source_page ?? ""),
      status: (row.status as Lead["status"]) ?? "new",
      createdAt:
        row.created_at instanceof Date
          ? row.created_at.toISOString()
          : String(row.created_at ?? ""),
    }));

    return {
      productsTotal,
      categoriesTotal,
      articlesTotal,
      partnersTotal,
      redirectsTotal,
      leadsTotal,
      leadsNew,
      leadsProcessing,
      recentLeads,
    };
  }

  const [products, categories, news, partners, redirects, leads] = await Promise.all([
    listPublishedProducts(),
    listPublishedCategories(),
    listNews(1, 500),
    listActivePartners(),
    listRedirects(),
    listLeads(),
  ]);

  return {
    productsTotal: products.length,
    categoriesTotal: categories.length,
    articlesTotal: news.total,
    partnersTotal: partners.length,
    redirectsTotal: redirects.length,
    leadsTotal: leads.length,
    leadsNew: leads.filter((l) => l.status === "new").length,
    leadsProcessing: leads.filter((l) => l.status === "processing").length,
    recentLeads: leads.slice(0, 8),
  };
}
