"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash2 } from "lucide-react";
import type { Article, ArticleCategory } from "@/features/articles/schema";
import { formatAdminDate, normalizeVietnameseText } from "@/lib/admin-labels";
import { AdminBulkActionBar } from "./admin-bulk-action-bar";
import { AdminConfirmDialog } from "./admin-confirm-dialog";
import { AdminDataTable } from "./admin-data-table";
import { AdminDependencyModal, type DependencyGroupView } from "./admin-dependency-modal";
import { AdminLinkageBanner } from "./admin-linkage-banner";
import { AdminPageHeader } from "./admin-page-header";
import { AdminStatusToggle } from "./admin-status-badge";
import { useAdminToast } from "./admin-toast";
import { ArticleCategoriesList } from "./article-categories-list";
import { ArticleCategoryModal } from "./article-category-modal";
import { buildArticleColumns } from "./article-table-columns";

interface ArtCatDepState {
  target: ArticleCategory;
  children: Array<{ id: string; name: string; slug: string; href: string }>;
  articles: Array<{ id: string; name: string; slug: string; href: string }>;
}

export function ArticlesManager({
  initialArticles,
  initialCategories,
  initialCategoryFilter = "all",
  initialTab = "articles",
}: {
  initialArticles: Article[];
  initialCategories: ArticleCategory[];
  initialCategoryFilter?: string;
  initialTab?: "articles" | "categories";
}) {
  const router = useRouter();
  const { showToast } = useAdminToast();
  const [tab, setTab] = useState<"articles" | "categories">(initialTab);
  const [articles, setArticles] = useState<Article[]>(initialArticles);
  const [categories, setCategories] = useState<ArticleCategory[]>(initialCategories);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState(initialCategoryFilter);
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft">("all");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkBusy, setBulkBusy] = useState(false);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteArticle, setDeleteArticle] = useState<Article | null>(null);
  const [deleteCat, setDeleteCat] = useState<ArticleCategory | null>(null);
  const [depState, setDepState] = useState<ArtCatDepState | null>(null);
  const [depBusyId, setDepBusyId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<ArticleCategory | null>(null);

  const catById = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);

  const articleCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const a of articles) counts[a.categoryId] = (counts[a.categoryId] ?? 0) + 1;
    return counts;
  }, [articles]);

  const childCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const c of categories) {
      if (c.parentId) counts[c.parentId] = (counts[c.parentId] ?? 0) + 1;
    }
    return counts;
  }, [categories]);

  const activeCategory =
    categoryFilter !== "all" ? catById.get(categoryFilter) ?? null : null;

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
    patch: Partial<Pick<Article, "status" | "sortOrder" | "categoryId">>,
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
      router.refresh();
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
      router.refresh();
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
      setSelectedIds((prev) => { const n = new Set(prev); n.delete(deleteArticle.id); return n; });
      showToast(`Đã xóa bài viết "${deleteArticle.title}".`);
      setDeleteArticle(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Lỗi xóa bài viết.", "error");
    } finally {
      setDeleting(false);
    }
  };

  const handleBulkAction = async (
    action: "publish" | "draft" | "delete" | "move_category",
    explicitIds?: string[],
    targetCategoryId?: string,
  ) => {
    const ids = explicitIds ?? Array.from(selectedIds);
    if (ids.length === 0) return;
    setBulkBusy(true);
    try {
      const res = await fetch("/api/admin/articles/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids, action, targetCategoryId }),
      });
      const json = (await res.json()) as { ok?: boolean; affected?: number; error?: string };
      if (!res.ok || !json.ok) throw new Error(json.error ?? "Thao tác hàng loạt thất bại.");
      const idSet = new Set(ids);
      if (action === "delete") {
        setArticles((cur) => cur.filter((x) => !idSet.has(x.id)));
        setBulkDeleteOpen(false);
        showToast(`Đã xóa ${json.affected ?? ids.length} bài viết.`);
      } else if (action === "move_category" && targetCategoryId) {
        const dest = catById.get(targetCategoryId);
        setArticles((cur) =>
          cur.map((x) => (idSet.has(x.id) ? { ...x, categoryId: targetCategoryId, categorySlug: dest?.slug ?? "tin-tuc" } : x)),
        );
        showToast(`Đã chuyển ${json.affected ?? ids.length} bài viết về "${dest?.name ?? "Tin tức"}".`);
      } else {
        const status = action === "publish" ? "published" : "draft";
        setArticles((cur) => cur.map((x) => (idSet.has(x.id) ? { ...x, status } : x)));
        showToast(`Đã chuyển ${json.affected ?? ids.length} bài viết sang ${status === "published" ? "Đang hiển thị" : "Đang ẩn"}.`);
      }
      setSelectedIds(new Set());
      router.refresh();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Lỗi thao tác hàng loạt.", "error");
    } finally {
      setBulkBusy(false);
    }
  };

  const executeDeleteCat = async (target: ArticleCategory) => {
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/article-categories/${target.id}`, { method: "DELETE" });
      const json = (await res.json()) as {
        ok?: boolean;
        error?: string;
        dependencies?: { children: ArtCatDepState["children"]; articles: ArtCatDepState["articles"] };
      };
      if (res.status === 409 && json.dependencies) {
        setDeleteCat(null);
        setDepState({ target, ...json.dependencies });
        return;
      }
      if (!res.ok || !json.ok) throw new Error(json.error ?? "Không thể xóa chuyên mục.");
      setCategories((cur) => cur.filter((x) => x.id !== target.id));
      setDeleteCat(null);
      setDepState(null);
      showToast(`Đã xóa chuyên mục "${target.name}".`);
      router.refresh();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Lỗi xóa chuyên mục.", "error");
    } finally {
      setDeleting(false);
    }
  };

  const depGroups: DependencyGroupView[] = depState
    ? [
        {
          key: "children",
          title: "Chuyên mục con đang liên kết",
          items: depState.children,
          unlinkLabel: "Gỡ khỏi chuyên mục cha",
          onUnlink: async (item) => {
            setDepBusyId(`children:${item.id}`);
            try {
              const res = await fetch(`/api/admin/article-categories/${item.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ parentId: null }),
              });
              if (!res.ok) throw new Error("Không thể gỡ chuyên mục con.");
              setCategories((cur) => cur.map((c) => (c.id === item.id ? { ...c, parentId: null } : c)));
              setDepState((s) => s ? { ...s, children: s.children.filter((x) => x.id !== item.id) } : null);
              showToast(`Đã gỡ "${item.name}" khỏi chuyên mục cha.`);
            } catch (err) {
              showToast(err instanceof Error ? err.message : "Lỗi gỡ liên kết.", "error");
            } finally {
              setDepBusyId(null);
            }
          },
        },
        {
          key: "articles",
          title: "Bài viết đang liên kết",
          items: depState.articles,
          unlinkLabel: "Chuyển về Tin tức",
          viewListHref: `/admin/articles?categoryId=${depState.target.id}`,
          viewListLabel: "Mở danh sách bài viết →",
          onUnlink: async (item) => {
            setDepBusyId(`articles:${item.id}`);
            try {
              const res = await fetch(`/api/admin/articles/${item.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ categoryId: "1" }),
              });
              if (!res.ok) throw new Error("Không thể chuyển bài viết.");
              setArticles((cur) =>
                cur.map((a) => (a.id === item.id ? { ...a, categoryId: "1", categorySlug: "tin-tuc" } : a)),
              );
              setDepState((s) => s ? { ...s, articles: s.articles.filter((x) => x.id !== item.id) } : null);
              showToast(`Đã chuyển "${item.name}" về chuyên mục Tin tức.`);
            } catch (err) {
              showToast(err instanceof Error ? err.message : "Lỗi chuyển chuyên mục.", "error");
            } finally {
              setDepBusyId(null);
            }
          },
        },
      ]
    : [];

  const articleColumns = buildArticleColumns({
    catById,
    busyId,
    activeCategoryId: activeCategory?.id ?? null,
    getPublicHref,
    onPatch: (item, patch, msg) => void patchArticle(item, patch, msg),
    onMoveToNews: (a) => void patchArticle(a, { categoryId: "1" }, `Đã chuyển "${a.title}" về Tin tức.`),
    onDelete: setDeleteArticle,
  });

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Tin tức & Chuyên mục"
        description={`Quản lý bài viết tin tức, bài giới thiệu công ty và các chuyên mục (${articles.length} bài viết · ${categories.length} chuyên mục).`}
        actions={
          tab === "articles" ? (
            <Link href="/admin/articles/new" className="btn-cic min-h-[40px] gap-1.5 px-4 py-2 text-[13px]">
              <Plus className="h-4 w-4" />
              <span>Thêm bài viết</span>
            </Link>
          ) : (
            <button type="button" onClick={() => { setEditingCat(null); setCatModalOpen(true); }} className="btn-cic min-h-[40px] gap-1.5 px-4 py-2 text-[13px]">
              <Plus className="h-4 w-4" />
              <span>Thêm chuyên mục</span>
            </button>
          )
        }
      />

      <div className="flex flex-wrap gap-1 border-b border-line pb-3">
        <button type="button" onClick={() => setTab("articles")} className={`border px-4 py-2 text-[13px] font-semibold transition-colors ${tab === "articles" ? "border-brand-primary bg-brand-primary-light text-brand-primary" : "border-line bg-white text-ink-body hover:text-brand-navy"}`}>
          Bài viết ({articles.length})
        </button>
        <button type="button" onClick={() => setTab("categories")} className={`border px-4 py-2 text-[13px] font-semibold transition-colors ${tab === "categories" ? "border-brand-primary bg-brand-primary-light text-brand-primary" : "border-line bg-white text-ink-body hover:text-brand-navy"}`}>
          Chuyên mục ({categories.length})
        </button>
      </div>

      {tab === "articles" ? (
        <div className="space-y-4">
          {activeCategory && activeCategory.id !== "1" && (
            <AdminLinkageBanner
              message={`Đang lọc ${filteredArticles.length} bài viết liên kết với chuyên mục “${activeCategory.name}”`}
              count={filteredArticles.length}
              unlinkLabel="Chuyển tất cả về Tin tức"
              busy={bulkBusy}
              backHref="/admin/articles?tab=categories"
              backLabel="Về chuyên mục"
              onUnlinkAll={() => void handleBulkAction("move_category", filteredArticles.map((a) => a.id), "1")}
              onClearFilter={() => { setCategoryFilter("all"); router.replace("/admin/articles"); }}
            />
          )}
          <AdminDataTable
            data={filteredArticles}
            columns={articleColumns}
            pageSize={20}
            searchValue={search}
            onSearchChange={setSearch}
            searchPlaceholder="Tìm theo tiêu đề hoặc đường dẫn..."
            getRowId={(a) => a.id}
            selectedIds={selectedIds}
            onSelectionChange={setSelectedIds}
            bulkBar={
              <AdminBulkActionBar
                selectedCount={selectedIds.size}
                busy={bulkBusy}
                onClear={() => setSelectedIds(new Set())}
                actions={[
                  { label: "Hiển thị", onClick: () => void handleBulkAction("publish") },
                  { label: "Ẩn", onClick: () => void handleBulkAction("draft") },
                  ...(activeCategory && activeCategory.id !== "1"
                    ? [{ label: "Chuyển về Tin tức", onClick: () => void handleBulkAction("move_category", undefined, "1") }]
                    : []),
                  { label: "Xóa đã chọn", danger: true, onClick: () => setBulkDeleteOpen(true) },
                ]}
              />
            }
            toolbarExtra={
              <>
                <select aria-label="Lọc theo chuyên mục" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="h-9 appearance-auto border border-line-input bg-white px-2.5 text-[13px] text-brand-navy">
                  <option value="all">Tất cả chuyên mục</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <select aria-label="Lọc theo trạng thái" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as "all" | "published" | "draft")} className="h-9 appearance-auto border border-line-input bg-white px-2.5 text-[13px] text-brand-navy">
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
                    <Link href={`/admin/articles/${a.id}`} className="font-bold text-brand-navy">{a.title}</Link>
                    <p className="text-[12px] text-ink-muted">{catById.get(a.categoryId)?.name ?? "Tin tức"} · {formatAdminDate(a.publishedAt, false)}</p>
                  </div>
                  <AdminStatusToggle status={a.status} disabled={busyId === a.id} onToggle={(next) => void patchArticle(a, { status: next }, "Đã cập nhật trạng thái bài viết.")} />
                </div>
                <div className="flex items-center justify-end gap-1.5">
                  <Link href={`/admin/articles/${a.id}`} className="inline-flex h-8 items-center gap-1 border border-line px-2.5 text-[12px] font-semibold text-brand-navy"><Pencil className="h-3.5 w-3.5" /><span>Sửa</span></Link>
                  <button type="button" onClick={() => setDeleteArticle(a)} className="inline-flex h-8 items-center gap-1 border border-line px-2.5 text-[12px] font-semibold text-red-600"><Trash2 className="h-3.5 w-3.5" /><span>Xóa</span></button>
                </div>
              </div>
            )}
          />
        </div>
      ) : (
        <ArticleCategoriesList
          categories={categories}
          articleCounts={articleCounts}
          childCounts={childCounts}
          busyId={busyId}
          onPatch={(cat, patch, msg) => void patchCategory(cat, patch, msg)}
          onViewArticles={(catId) => { setCategoryFilter(catId); setTab("articles"); }}
          onEdit={(cat) => { setEditingCat(cat); setCatModalOpen(true); }}
          onDelete={setDeleteCat}
        />
      )}

      <ArticleCategoryModal
        open={catModalOpen}
        editing={editingCat}
        onClose={() => setCatModalOpen(false)}
        onSaved={(saved, isEdit) => {
          setCategories((cur) => (isEdit ? cur.map((x) => (x.id === saved.id ? saved : x)) : [...cur, saved]).sort((a, b) => a.sortOrder - b.sortOrder));
          showToast(isEdit ? "Đã cập nhật chuyên mục." : "Đã thêm chuyên mục mới.");
        }}
        onError={(msg) => showToast(msg, "error")}
      />

      <AdminConfirmDialog open={Boolean(deleteArticle)} title="Xóa bài viết?" description={`Bạn chắc chắn muốn xóa bài viết "${deleteArticle?.title ?? ""}"?`} busy={deleting} onCancel={() => setDeleteArticle(null)} onConfirm={() => void confirmDeleteArticle()} />
      <AdminConfirmDialog open={bulkDeleteOpen} title={`Xóa ${selectedIds.size} bài viết đã chọn?`} description="Toàn bộ các bài viết đang chọn sẽ bị xóa vĩnh viễn." busy={bulkBusy} onCancel={() => setBulkDeleteOpen(false)} onConfirm={() => void handleBulkAction("delete")} />
      <AdminConfirmDialog open={Boolean(deleteCat)} title="Xóa chuyên mục?" description={`Bạn chắc chắn muốn xóa chuyên mục "${deleteCat?.name ?? ""}"? Hệ thống sẽ kiểm tra liên kết trước khi xóa.`} busy={deleting} onCancel={() => setDeleteCat(null)} onConfirm={() => { if (deleteCat) void executeDeleteCat(deleteCat); }} />
      <AdminDependencyModal open={Boolean(depState)} title="Không thể xóa chuyên mục" entityName={depState?.target.name ?? ""} groups={depGroups} busyId={depBusyId} deleting={deleting} onClose={() => setDepState(null)} onConfirmDelete={() => { if (depState) void executeDeleteCat(depState.target); }} />
    </div>
  );
}
