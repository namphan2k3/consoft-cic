"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import { ExternalLink, Pencil, Plus, Trash2 } from "lucide-react";
import type { Article, ArticleCategory } from "@/features/articles/schema";
import { formatAdminDate, normalizeVietnameseText } from "@/lib/admin-labels";
import { AdminConfirmDialog } from "./admin-confirm-dialog";
import { AdminDataTable } from "./admin-data-table";
import { AdminOrderInput } from "./admin-order-input";
import { AdminPageHeader } from "./admin-page-header";
import { AdminStatusToggle } from "./admin-status-badge";
import { useAdminToast } from "./admin-toast";
import { ArticleCategoriesList } from "./article-categories-list";
import { ArticleCategoryModal } from "./article-category-modal";

export function ArticlesManager({
  initialArticles,
  initialCategories,
}: {
  initialArticles: Article[];
  initialCategories: ArticleCategory[];
}) {
  const { showToast } = useAdminToast();
  const [tab, setTab] = useState<"articles" | "categories">("articles");
  const [articles, setArticles] = useState<Article[]>(initialArticles);
  const [categories, setCategories] = useState<ArticleCategory[]>(initialCategories);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft">("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteArticle, setDeleteArticle] = useState<Article | null>(null);
  const [deleteCat, setDeleteCat] = useState<ArticleCategory | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<ArticleCategory | null>(null);

  const catById = useMemo(
    () => new Map(categories.map((c) => [c.id, c])),
    [categories],
  );

  const filteredArticles = useMemo(() => {
    const q = normalizeVietnameseText(search);
    return articles.filter((a) => {
      if (categoryFilter !== "all" && a.categoryId !== categoryFilter) return false;
      if (statusFilter !== "all" && a.status !== statusFilter) return false;
      if (!q) return true;
      return normalizeVietnameseText(`${a.title} ${a.enData.title} ${a.slug}`).includes(q);
    });
  }, [articles, search, categoryFilter, statusFilter]);

  const getPublicHref = (a: Article) => {
    const cat = catById.get(a.categoryId);
    const isNews = a.categoryId === "1" || Boolean(cat?.isNewsRoot);
    return isNews ? `/tin-tuc/${a.slug}` : `/gioi-thieu/${a.slug}`;
  };

  const patchArticle = async (
    item: Article,
    patch: Partial<Pick<Article, "status" | "sortOrder">>,
    msg: string,
  ) => {
    const prev = articles;
    setBusyId(item.id);
    setArticles((cur) => cur.map((x) => (x.id === item.id ? { ...x, ...patch } : x)));
    try {
      const res = await fetch(`/api/admin/articles/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const json = (await res.json()) as { ok?: boolean; item?: Article; error?: string };
      if (!res.ok || !json.ok || !json.item) throw new Error(json.error ?? "Không thể cập nhật.");
      setArticles((cur) => cur.map((x) => (x.id === item.id ? json.item! : x)));
      showToast(msg);
    } catch (err) {
      setArticles(prev);
      showToast(err instanceof Error ? err.message : "Lỗi cập nhật bài viết.", "error");
    } finally {
      setBusyId(null);
    }
  };

  const patchCategory = async (
    cat: ArticleCategory,
    patch: Partial<Pick<ArticleCategory, "status" | "sortOrder">>,
    msg: string,
  ) => {
    const prev = categories;
    setBusyId(cat.id);
    setCategories((cur) => cur.map((x) => (x.id === cat.id ? { ...x, ...patch } : x)));
    try {
      const res = await fetch(`/api/admin/article-categories/${cat.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const json = (await res.json()) as { ok?: boolean; item?: ArticleCategory; error?: string };
      if (!res.ok || !json.ok || !json.item) throw new Error(json.error ?? "Không thể cập nhật.");
      setCategories((cur) =>
        cur.map((x) => (x.id === cat.id ? json.item! : x)).sort((a, b) => a.sortOrder - b.sortOrder),
      );
      showToast(msg);
    } catch (err) {
      setCategories(prev);
      showToast(err instanceof Error ? err.message : "Lỗi cập nhật chuyên mục.", "error");
    } finally {
      setBusyId(null);
    }
  };

  const confirmDeleteArticle = async () => {
    if (!deleteArticle) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/articles/${deleteArticle.id}`, { method: "DELETE" });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) throw new Error(json.error ?? "Không thể xóa bài viết.");
      setArticles((cur) => cur.filter((x) => x.id !== deleteArticle.id));
      showToast(`Đã xóa bài viết "${deleteArticle.title}".`);
      setDeleteArticle(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Lỗi xóa bài viết.", "error");
    } finally {
      setDeleting(false);
    }
  };

  const confirmDeleteCat = async () => {
    if (!deleteCat) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/article-categories/${deleteCat.id}`, { method: "DELETE" });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) throw new Error(json.error ?? "Không thể xóa chuyên mục.");
      setCategories((cur) => cur.filter((x) => x.id !== deleteCat.id));
      showToast(`Đã xóa chuyên mục "${deleteCat.name}".`);
      setDeleteCat(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Lỗi xóa chuyên mục.", "error");
    } finally {
      setDeleting(false);
    }
  };

  const articleColumns: ColumnDef<Article, unknown>[] = [
    {
      accessorKey: "title",
      header: "Bài viết",
      size: 38,
      cell: ({ row }) => {
        const a = row.original;
        return (
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <Link
                href={`/admin/articles/${a.id}`}
                className="font-bold text-brand-navy transition-colors hover:text-brand-primary"
              >
                {a.title}
              </Link>
              {a.enData.title && (
                <span className="border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                  EN
                </span>
              )}
            </div>
            <p className="mt-0.5 truncate text-[12px] text-ink-muted">
              {getPublicHref(a)}
            </p>
          </div>
        );
      },
    },
    {
      accessorKey: "categoryId",
      header: "Chuyên mục",
      size: 16,
      cell: ({ row }) => (
        <span className="text-[12.5px] text-ink-body">
          {catById.get(row.original.categoryId)?.name ?? "Tin tức"}
        </span>
      ),
    },
    {
      accessorKey: "publishedAt",
      header: "Ngày đăng",
      size: 11,
      cell: ({ row }) => (
        <span className="text-[12.5px] text-ink-muted">
          {formatAdminDate(row.original.publishedAt, false) || "—"}
        </span>
      ),
    },
    {
      accessorKey: "sortOrder",
      header: "Thứ tự",
      size: 11,
      cell: ({ row }) => (
        <AdminOrderInput
          value={row.original.sortOrder}
          disabled={busyId === row.original.id}
          label={`Thứ tự ${row.original.title}`}
          onCommit={(nextOrder) =>
            void patchArticle(row.original, { sortOrder: nextOrder }, `Đã cập nhật thứ tự thành ${nextOrder}.`)
          }
        />
      ),
    },
    {
      accessorKey: "status",
      header: "Hiển thị",
      size: 12,
      cell: ({ row }) => (
        <AdminStatusToggle
          status={row.original.status}
          disabled={busyId === row.original.id}
          label={`Trạng thái hiển thị ${row.original.title}`}
          onToggle={(next) =>
            void patchArticle(
              row.original,
              { status: next },
              `Đã chuyển sang ${next === "published" ? "Đang hiển thị" : "Đang ẩn"}.`,
            )
          }
        />
      ),
    },
    {
      id: "actions",
      header: "Thao tác",
      enableSorting: false,
      size: 12,
      cell: ({ row }) => {
        const a = row.original;
        return (
          <div className="flex items-center gap-1">
            <Link
              href={`/admin/articles/${a.id}`}
              title="Sửa bài viết"
              aria-label={`Sửa ${a.title}`}
              className="flex h-8 w-8 items-center justify-center border border-line text-brand-navy hover:border-brand-primary hover:text-brand-primary"
            >
              <Pencil className="h-4 w-4" />
            </Link>
            <a
              href={getPublicHref(a)}
              target="_blank"
              rel="noopener noreferrer"
              title="Xem ngoài website"
              aria-label={`Xem ${a.title}`}
              className="flex h-8 w-8 items-center justify-center border border-line text-ink-body hover:border-brand-primary hover:text-brand-primary"
            >
              <ExternalLink className="h-4 w-4" />
            </a>
            <button
              type="button"
              title="Xóa bài viết"
              aria-label={`Xóa ${a.title}`}
              onClick={() => setDeleteArticle(a)}
              className="flex h-8 w-8 items-center justify-center border border-line text-red-600 hover:border-red-600 hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Tin tức & Chuyên mục"
        description={`Quản lý bài viết tin tức, bài giới thiệu công ty và các chuyên mục (${articles.length} bài viết · ${categories.length} chuyên mục).`}
        actions={
          tab === "articles" ? (
            <Link
              href="/admin/articles/new"
              className="btn-cic min-h-[40px] gap-1.5 px-4 py-2 text-[13px]"
            >
              <Plus className="h-4 w-4" />
              <span>Thêm bài viết</span>
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => {
                setEditingCat(null);
                setCatModalOpen(true);
              }}
              className="btn-cic min-h-[40px] gap-1.5 px-4 py-2 text-[13px]"
            >
              <Plus className="h-4 w-4" />
              <span>Thêm chuyên mục</span>
            </button>
          )
        }
      />

      <div className="flex flex-wrap gap-1 border-b border-line pb-3">
        <button
          type="button"
          onClick={() => setTab("articles")}
          className={`border px-4 py-2 text-[13px] font-semibold transition-colors ${
            tab === "articles"
              ? "border-brand-primary bg-brand-primary-light text-brand-primary"
              : "border-line bg-white text-ink-body hover:text-brand-navy"
          }`}
        >
          Bài viết ({articles.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("categories")}
          className={`border px-4 py-2 text-[13px] font-semibold transition-colors ${
            tab === "categories"
              ? "border-brand-primary bg-brand-primary-light text-brand-primary"
              : "border-line bg-white text-ink-body hover:text-brand-navy"
          }`}
        >
          Chuyên mục ({categories.length})
        </button>
      </div>

      {tab === "articles" ? (
        <AdminDataTable
          data={filteredArticles}
          columns={articleColumns}
          pageSize={20}
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder="Tìm theo tiêu đề hoặc đường dẫn..."
          toolbarExtra={
            <>
              <select
                aria-label="Lọc theo chuyên mục"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="h-9 appearance-auto border border-line-input bg-white px-2.5 text-[13px] text-brand-navy"
              >
                <option value="all">Tất cả chuyên mục</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              <select
                aria-label="Lọc theo trạng thái"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as "all" | "published" | "draft")}
                className="h-9 appearance-auto border border-line-input bg-white px-2.5 text-[13px] text-brand-navy"
              >
                <option value="all">Tất cả trạng thái</option>
                <option value="published">Đang hiển thị</option>
                <option value="draft">Đang ẩn</option>
              </select>
            </>
          }
          renderMobileCard={(a) => (
            <div className="space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <Link href={`/admin/articles/${a.id}`} className="font-bold text-brand-navy">
                    {a.title}
                  </Link>
                  <p className="text-[12px] text-ink-muted">
                    {catById.get(a.categoryId)?.name ?? "Tin tức"} · {formatAdminDate(a.publishedAt, false)}
                  </p>
                </div>
                <AdminStatusToggle
                  status={a.status}
                  disabled={busyId === a.id}
                  onToggle={(next) =>
                    void patchArticle(a, { status: next }, "Đã cập nhật trạng thái bài viết.")
                  }
                />
              </div>
              <div className="flex items-center justify-end gap-1.5">
                <Link
                  href={`/admin/articles/${a.id}`}
                  className="inline-flex h-8 items-center gap-1 border border-line px-2.5 text-[12px] font-semibold text-brand-navy"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Sửa</span>
                </Link>
                <button
                  type="button"
                  onClick={() => setDeleteArticle(a)}
                  className="inline-flex h-8 items-center gap-1 border border-line px-2.5 text-[12px] font-semibold text-red-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Xóa</span>
                </button>
              </div>
            </div>
          )}
        />
      ) : (
        <ArticleCategoriesList
          categories={categories}
          busyId={busyId}
          onPatch={(cat, patch, msg) => void patchCategory(cat, patch, msg)}
          onEdit={(cat) => {
            setEditingCat(cat);
            setCatModalOpen(true);
          }}
          onDelete={setDeleteCat}
        />
      )}

      <ArticleCategoryModal
        open={catModalOpen}
        editing={editingCat}
        onClose={() => setCatModalOpen(false)}
        onSaved={(saved, isEdit) => {
          setCategories((cur) =>
            (isEdit ? cur.map((x) => (x.id === saved.id ? saved : x)) : [...cur, saved]).sort(
              (a, b) => a.sortOrder - b.sortOrder,
            ),
          );
          showToast(isEdit ? "Đã cập nhật chuyên mục." : "Đã thêm chuyên mục mới.");
        }}
        onError={(msg) => showToast(msg, "error")}
      />

      <AdminConfirmDialog
        open={Boolean(deleteArticle)}
        title="Xóa bài viết?"
        description={`Bạn chắc chắn muốn xóa bài viết "${deleteArticle?.title ?? ""}"?`}
        busy={deleting}
        onCancel={() => setDeleteArticle(null)}
        onConfirm={() => void confirmDeleteArticle()}
      />

      <AdminConfirmDialog
        open={Boolean(deleteCat)}
        title="Xóa chuyên mục?"
        description={`Bạn chắc chắn muốn xóa chuyên mục "${deleteCat?.name ?? ""}"?`}
        busy={deleting}
        onCancel={() => setDeleteCat(null)}
        onConfirm={() => void confirmDeleteCat()}
      />
    </div>
  );
}
