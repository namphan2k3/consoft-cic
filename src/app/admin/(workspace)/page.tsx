import Link from "next/link";
import {
  ArrowRight,
  FolderTree,
  Globe,
  Handshake,
  Inbox,
  Newspaper,
  Package,
} from "lucide-react";
import { getDashboardMetrics } from "@/features/dashboard/service";
import { getServerAdminSession } from "@/lib/admin-auth";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import {
  LEAD_STATUS_BADGE_CLASSES,
  LEAD_STATUS_OPTIONS,
  LEAD_TYPE_LABELS,
  formatAdminDate,
} from "@/lib/admin-labels";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const m = await getDashboardMetrics();
  const session = await getServerAdminSession();
  const canManageContent = session?.role === "editor" || session?.role === "super_admin";

  const cards = [
    {
      label: "Yêu cầu khách hàng",
      value: m.leadsTotal,
      hint: `${m.leadsNew.toLocaleString("vi-VN")} mới · ${m.leadsProcessing.toLocaleString("vi-VN")} đang xử lý`,
      Icon: Inbox,
      href: "/admin/leads",
    },
    {
      label: "Sản phẩm phần mềm",
      value: m.productsTotal,
      hint: "Đang quản lý trên website",
      Icon: Package,
      href: canManageContent ? "/admin/products" : null,
    },
    {
      label: "Danh mục sản phẩm",
      value: m.categoriesTotal,
      hint: "Phân nhóm menu tối đa 3 cấp",
      Icon: FolderTree,
      href: canManageContent ? "/admin/categories" : null,
    },
    {
      label: "Tin tức & Giới thiệu",
      value: m.articlesTotal,
      hint: "Hỗ trợ tiếng Việt & tiếng Anh",
      Icon: Newspaper,
      href: canManageContent ? "/admin/articles" : null,
    },
    {
      label: "Khách hàng & Đối tác",
      value: m.partnersTotal,
      hint: "Logo hiển thị ở cuối trang",
      Icon: Handshake,
      href: canManageContent ? "/admin/partners" : null,
    },
    {
      label: "Chuyển hướng link cũ",
      value: m.redirectsTotal,
      hint: "Tự động chuyển sang link mới",
      Icon: Globe,
      href: canManageContent ? "/admin/seo" : null,
    },
  ];

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Tổng quan"
        description="Tình hình nội dung và yêu cầu từ khách hàng trên website CIC Consoft."
        actions={
          <Link href="/admin/leads" className="btn-cic min-h-[40px] gap-2 px-4 py-2 text-[13px]">
            <span>Xem yêu cầu khách hàng</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        }
      />

      {/* KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map(({ label, value, hint, Icon, href }) => {
          const inner = (
            <div className="flex h-full items-start justify-between gap-3 border border-t-[3px] border-line border-t-brand-navy bg-white p-5 transition-colors hover:border-t-brand-primary">
              <div>
                <p className="text-[12.5px] font-semibold uppercase tracking-[0.04em] text-ink-muted">
                  {label}
                </p>
                <p className="mt-1 text-[28px] font-bold leading-tight text-brand-navy">
                  {value.toLocaleString("vi-VN")}
                </p>
                <p className="mt-1 text-[12px] text-ink-muted">{hint}</p>
              </div>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-brand-primary-light text-brand-primary">
                <Icon className="h-5 w-5" />
              </span>
            </div>
          );
          return href ? (
            <Link key={label} href={href}>
              {inner}
            </Link>
          ) : (
            <div key={label}>{inner}</div>
          );
        })}
      </div>

      {/* Recent Leads */}
      <section className="border border-line bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3.5">
          <h2 className="text-[16px] font-bold text-brand-navy">
            Yêu cầu mới nhất từ khách hàng
          </h2>
          <Link
            href="/admin/leads"
            className="text-[13px] font-bold text-brand-primary hover:underline"
          >
            Xem tất cả →
          </Link>
        </div>

        <div className="divide-y divide-line">
          {m.recentLeads.length === 0 ? (
            <p className="px-5 py-8 text-center text-[13.5px] text-ink-muted">
              Chưa có yêu cầu nào từ khách hàng.
            </p>
          ) : (
            m.recentLeads.map((lead) => {
              const badgeCls =
                LEAD_STATUS_BADGE_CLASSES[lead.status] ?? LEAD_STATUS_BADGE_CLASSES.new;
              const statusLabel =
                LEAD_STATUS_OPTIONS.find((o) => o.value === lead.status)?.label ?? "Mới";
              return (
                <div
                  key={lead.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 text-[13.5px]"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-brand-navy">{lead.fullName}</span>
                      <span className="border border-line bg-surface-soft px-2 py-0.5 text-[11px] font-semibold text-ink-body">
                        {LEAD_TYPE_LABELS[lead.leadType] ?? lead.leadType}
                      </span>
                      <span className={`border px-2 py-0.5 text-[11px] font-bold ${badgeCls}`}>
                        {statusLabel}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-[12.5px] text-ink-muted">
                      {lead.email}
                      {lead.phone ? ` · ${lead.phone}` : ""}
                      {lead.subject ? ` — ${lead.subject}` : ""}
                    </p>
                  </div>
                  <span className="shrink-0 text-[12px] text-ink-muted">
                    {formatAdminDate(lead.createdAt, true)}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}
