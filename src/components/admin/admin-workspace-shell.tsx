"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  FileText,
  FolderTree,
  Globe,
  Headset,
  Handshake,
  Image as ImageIcon,
  Inbox,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Menu,
  Newspaper,
  Package,
  Settings,
  ShieldCheck,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { ROLE_LABELS } from "@/lib/admin-labels";
import { AdminChangePasswordModal } from "./admin-change-password-modal";
import { AdminToastProvider } from "./admin-toast";

export type ClientAdminRole = "sales" | "editor" | "super_admin";

export interface AdminNavUser {
  id: string;
  email: string;
  fullName: string;
  role: ClientAdminRole;
}

interface NavItem {
  label: string;
  href: string;
  Icon: LucideIcon;
  minRole: ClientAdminRole;
  upcoming?: boolean;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

const ROLE_RANK: Record<ClientAdminRole, number> = {
  sales: 1,
  editor: 2,
  super_admin: 3,
};

const NAV_GROUPS: NavGroup[] = [
  {
    title: "Tổng quan",
    items: [
      { label: "Tổng quan", href: "/admin", Icon: LayoutDashboard, minRole: "sales" },
      { label: "Yêu cầu khách hàng", href: "/admin/leads", Icon: Inbox, minRole: "sales" },
    ],
  },
  {
    title: "Nội dung website",
    items: [
      { label: "Danh mục phần mềm", href: "/admin/categories", Icon: FolderTree, minRole: "editor" },
      { label: "Sản phẩm & Tính năng", href: "/admin/products", Icon: Package, minRole: "editor" },
      { label: "Tin tức", href: "/admin/articles", Icon: Newspaper, minRole: "editor" },
      { label: "Trang tĩnh", href: "/admin/pages", Icon: FileText, minRole: "editor" },
      { label: "Banner & Slide", href: "/admin/banners", Icon: ImageIcon, minRole: "editor" },
      { label: "Khách hàng & Đối tác", href: "/admin/partners", Icon: Handshake, minRole: "editor" },
      { label: "Nhân viên hỗ trợ", href: "/admin/supports", Icon: Headset, minRole: "editor" },
    ],
  },
  {
    title: "Hình ảnh & Tìm kiếm",
    items: [
      { label: "Thư viện ảnh", href: "/admin/media", Icon: ImageIcon, minRole: "editor" },
      { label: "SEO & Chuyển hướng", href: "/admin/seo", Icon: Globe, minRole: "editor" },
    ],
  },
  {
    title: "Cài đặt hệ thống",
    items: [
      { label: "Cài đặt chung", href: "/admin/settings", Icon: Settings, minRole: "super_admin" },
      { label: "Tài khoản quản trị", href: "/admin/users", Icon: Users, minRole: "super_admin" },
      { label: "Lịch sử thao tác", href: "/admin/logs", Icon: Activity, minRole: "super_admin" },
    ],
  },
];

interface AdminWorkspaceShellProps {
  user: AdminNavUser;
  newLeadsCount?: number;
  children: ReactNode;
}

export function AdminWorkspaceShell({
  user,
  newLeadsCount = 0,
  children,
}: AdminWorkspaceShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showUpcoming, setShowUpcoming] = useState(false);
  const [changePassOpen, setChangePassOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const canAccess = (minRole: ClientAdminRole) =>
    ROLE_RANK[user.role] >= ROLE_RANK[minRole];

  const upcomingItems = NAV_GROUPS.flatMap((group) =>
    group.items.filter((item) => item.upcoming && canAccess(item.minRole)),
  );

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/admin/auth/logout", { method: "POST" });
    } finally {
      router.push("/admin/login");
      router.refresh();
    }
  };

  const renderSidebar = () => (
    <div className="flex h-full flex-col bg-brand-navy text-white">
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/10 px-4">
        <Link
          href="/admin"
          className="flex items-center gap-2.5"
          onClick={() => setMobileOpen(false)}
        >
          <Image
            src={siteConfig.logos.primary}
            alt="CIC Since 1990"
            width={76}
            height={42}
            unoptimized
            className="h-8 w-auto bg-white px-1 py-0.5"
          />
          <div className="leading-tight">
            <p className="text-[13px] font-bold tracking-wide text-white">CONSOFT CMS</p>
            <p className="text-[11px] text-white/60">Quản trị nội dung</p>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Đóng menu"
          className="text-white/70 hover:text-white lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="cic-sidebar-scroll flex-1 overflow-y-auto px-3 py-4">
        {NAV_GROUPS.map((group) => {
          const activeItems = group.items.filter(
            (item) => !item.upcoming && canAccess(item.minRole),
          );
          if (activeItems.length === 0) return null;
          return (
            <div key={group.title} className="mb-4">
              <p className="mb-1.5 px-3 text-[10.5px] font-bold uppercase tracking-[0.06em] text-white/45">
                {group.title}
              </p>
              <ul className="space-y-0.5">
                {activeItems.map((item) => {
                  const active =
                    item.href === "/admin"
                      ? pathname === "/admin"
                      : pathname === item.href || pathname.startsWith(`${item.href}/`);
                  const Icon = item.Icon;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className={`flex items-center gap-2.5 border-l-[3px] px-2.5 py-2 text-[13.5px] transition-colors ${
                          active
                            ? "border-brand-primary bg-white/[0.12] font-semibold text-white"
                            : "border-transparent text-white/75 hover:bg-white/[0.07] hover:text-white"
                        }`}
                      >
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            active ? "text-brand-primary" : "text-white/55"
                          }`}
                        />
                        <span className="leading-snug">{item.label}</span>
                        {item.href === "/admin/leads" && newLeadsCount > 0 && (
                          <span className="ml-auto rounded-sm bg-brand-primary px-1.5 py-0.5 text-[11px] font-bold leading-none text-white">
                            {newLeadsCount.toLocaleString("vi-VN")}
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}

        {upcomingItems.length > 0 && (
          <div className="mt-5 border-t border-white/10 pt-3">
            <button
              type="button"
              onClick={() => setShowUpcoming((prev) => !prev)}
              aria-expanded={showUpcoming}
              className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-[12px] font-semibold text-white/55 transition-colors hover:bg-white/[0.05] hover:text-white/80"
            >
              <span>Chức năng sắp ra mắt ({upcomingItems.length})</span>
              {showUpcoming ? (
                <ChevronDown className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5 shrink-0" />
              )}
            </button>
            {showUpcoming && (
              <ul className="mt-1 space-y-0.5">
                {upcomingItems.map((item) => {
                  const Icon = item.Icon;
                  return (
                    <li key={item.href}>
                      <span
                        title="Chức năng đang được bổ sung"
                        className="flex cursor-default items-center gap-2.5 border-l-[3px] border-transparent px-2.5 py-1.5 text-[13px] text-white/40"
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span className="leading-snug">{item.label}</span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}
      </nav>

      <div className="shrink-0 border-t border-white/10 p-3">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between gap-2 border border-white/15 bg-white/[0.04] px-3 py-2 text-[12.5px] font-medium text-white/80 transition-colors hover:bg-white/10 hover:text-white"
        >
          <span>Xem website công khai</span>
          <ExternalLink className="h-3.5 w-3.5 shrink-0" />
        </a>
      </div>
    </div>
  );

  return (
    <AdminToastProvider>
      <div className="flex min-h-screen bg-surface-soft text-ink-primary">
        {/* Desktop Sidebar */}
        <aside className="sticky top-0 hidden h-screen w-[264px] shrink-0 lg:block">
          {renderSidebar()}
        </aside>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="fixed inset-0 z-[100] flex lg:hidden">
            <div
              className="fixed inset-0 bg-brand-navy/60"
              onClick={() => setMobileOpen(false)}
            />
            <aside className="relative z-10 h-full w-[264px] max-w-[82vw] shadow-card">
              {renderSidebar()}
            </aside>
          </div>
        )}

        {/* Main Workspace */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-line bg-white px-4 sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Mở menu quản trị"
                className="flex h-9 w-9 shrink-0 items-center justify-center border border-line text-brand-navy hover:bg-surface-soft lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>
              <span className="inline-flex items-center gap-1.5 truncate text-[12.5px] font-semibold text-ink-muted">
                <ShieldCheck className="h-4 w-4 shrink-0 text-brand-primary" />
                <span className="truncate">Hệ thống quản trị website CIC Consoft</span>
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              {newLeadsCount > 0 && (
                <Link
                  href="/admin/leads"
                  className="inline-flex h-9 items-center gap-1.5 border border-brand-primary-border bg-brand-primary-light px-2.5 text-[12px] font-bold text-brand-primary transition-colors hover:bg-brand-primary hover:text-white"
                >
                  <Inbox className="h-3.5 w-3.5 shrink-0" />
                  <span>{newLeadsCount.toLocaleString("vi-VN")}</span>
                  <span className="hidden md:inline">yêu cầu mới</span>
                </Link>
              )}
              <div className="hidden text-right leading-tight sm:block">
                <p className="text-[13px] font-bold text-brand-navy">{user.fullName}</p>
                <p className="text-[11px] text-ink-muted">
                  {ROLE_LABELS[user.role]} · {user.email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setChangePassOpen(true)}
                className="inline-flex h-9 items-center gap-1.5 border border-line-input bg-white px-3 text-[12.5px] font-semibold text-brand-navy transition-colors hover:border-brand-primary hover:text-brand-primary"
              >
                <KeyRound className="h-4 w-4" />
                <span className="hidden sm:inline">Đổi mật khẩu</span>
              </button>
              <button
                type="button"
                disabled={loggingOut}
                onClick={handleLogout}
                className="inline-flex h-9 items-center gap-1.5 border border-line-input bg-white px-3 text-[12.5px] font-semibold text-brand-navy transition-colors hover:border-brand-primary hover:text-brand-primary disabled:opacity-50"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Đăng xuất</span>
              </button>
            </div>
          </header>

          <main className="min-w-0 flex-1 p-4 sm:p-6">{children}</main>
        </div>
      </div>
      <AdminChangePasswordModal
        open={changePassOpen}
        onClose={() => setChangePassOpen(false)}
      />
    </AdminToastProvider>
  );
}
