import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";
import type { Locale } from "@/lib/types";

interface PaginationBarProps {
  basePath: string;
  currentPage: number;
  totalPages: number;
  locale: Locale;
}

function pageHref(basePath: string, page: number): string {
  return page <= 1 ? basePath : `${basePath}?page=${page}`;
}

/**
 * Matches `consoft.vn`'s circular numbered pagination (`1 2 3 4 5 6 Next Last ›`)
 * styled with CIC brand tokens.
 */
export function PaginationBar({
  basePath,
  currentPage,
  totalPages,
  locale,
}: PaginationBarProps) {
  if (totalPages <= 1) return null;

  const isEn = locale === "en";
  const maxVisible = 6;
  let start = Math.max(1, currentPage - 2);
  let end = start + maxVisible - 1;
  if (end > totalPages) {
    end = totalPages;
    start = Math.max(1, end - maxVisible + 1);
  }

  const pages: number[] = [];
  for (let p = start; p <= end; p++) {
    pages.push(p);
  }

  const navLinkCls =
    "inline-flex h-10 items-center gap-1 px-2 text-[13.5px] font-bold text-brand-navy transition-colors hover:text-brand-primary";

  return (
    <nav
      aria-label="Pagination"
      className="mt-12 flex flex-wrap items-center justify-center gap-2"
    >
      {currentPage > 1 && (
        <>
          <Link
            href={pageHref(basePath, 1)}
            aria-label={isEn ? "First page" : "Trang đầu"}
            className={navLinkCls}
          >
            <ChevronsLeft className="h-4 w-4" />
            <span>{isEn ? "First" : "Đầu"}</span>
          </Link>
          <Link
            href={pageHref(basePath, currentPage - 1)}
            aria-label={isEn ? "Previous page" : "Trang trước"}
            className={navLinkCls}
          >
            <ChevronLeft className="h-4 w-4" />
            <span>{isEn ? "Prev" : "Trước"}</span>
          </Link>
        </>
      )}

      {pages.map((p) => {
        const isCurrent = p === currentPage;
        if (isCurrent) {
          return (
            <span
              key={p}
              aria-current="page"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-brand-primary bg-brand-primary text-[14px] font-bold text-white shadow-sm"
            >
              {p}
            </span>
          );
        }
        return (
          <Link
            key={p}
            href={pageHref(basePath, p)}
            aria-label={isEn ? `Page ${p}` : `Trang ${p}`}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-line-input bg-white text-[14px] font-bold text-brand-navy transition-colors hover:border-brand-primary hover:bg-brand-primary-light hover:text-brand-primary"
          >
            {p}
          </Link>
        );
      })}

      {currentPage < totalPages && (
        <>
          <Link
            href={pageHref(basePath, currentPage + 1)}
            aria-label={isEn ? "Next page" : "Trang sau"}
            className={navLinkCls}
          >
            <span>{isEn ? "Next" : "Sau"}</span>
            <ChevronRight className="h-4 w-4" />
          </Link>
          <Link
            href={pageHref(basePath, totalPages)}
            aria-label={isEn ? "Last page" : "Trang cuối"}
            className={navLinkCls}
          >
            <span>{isEn ? "Last" : "Cuối"}</span>
            <ChevronsRight className="h-4 w-4" />
          </Link>
        </>
      )}
    </nav>
  );
}
