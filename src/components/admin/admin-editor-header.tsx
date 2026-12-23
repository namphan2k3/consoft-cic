import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ExternalLink } from "lucide-react";

export interface EditorHeaderTab {
  label: string;
  href: string;
  active: boolean;
  count?: number;
}

interface AdminEditorHeaderProps {
  backHref: string;
  backLabel: string;
  title: string;
  subtitle?: string;
  previewHref?: string;
  tabs?: EditorHeaderTab[];
  actions?: ReactNode;
}

export function AdminEditorHeader({
  backHref,
  backLabel,
  title,
  subtitle,
  previewHref,
  tabs,
  actions,
}: AdminEditorHeaderProps) {
  return (
    <div className="border-b border-line pb-4">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-ink-muted transition-colors hover:text-brand-primary"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{backLabel}</span>
        </Link>
        {previewHref && (
          <a
            href={previewHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-brand-primary hover:underline"
          >
            <span>Xem ngoài website</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
      </div>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-[22px] font-bold leading-tight tracking-tight text-brand-navy">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-1 text-[13.5px] text-ink-muted">{subtitle}</p>
          )}
        </div>
        {actions && (
          <div className="flex flex-wrap items-center gap-2">{actions}</div>
        )}
      </div>

      {tabs && tabs.length > 0 && (
        <nav
          aria-label="Chuyển mục chỉnh sửa"
          className="mt-4 flex flex-wrap gap-1 border-t border-line pt-3"
        >
          {tabs.map((tab) => (
            <Link
              key={tab.href}
              href={tab.href}
              className={`inline-flex items-center gap-2 border px-3.5 py-2 text-[13px] font-semibold transition-colors ${
                tab.active
                  ? "border-brand-primary bg-brand-primary-light text-brand-primary"
                  : "border-line bg-white text-ink-body hover:border-line-input hover:text-brand-navy"
              }`}
            >
              <span>{tab.label}</span>
              {typeof tab.count === "number" && (
                <span
                  className={`px-1.5 py-0.5 text-[11px] font-bold ${
                    tab.active
                      ? "bg-brand-primary text-white"
                      : "bg-surface-editorial text-ink-muted"
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}
