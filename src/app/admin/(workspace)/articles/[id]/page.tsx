import { notFound } from "next/navigation";
import {
  getArticleByIdAdmin,
  listAllArticleCategoriesAdmin,
} from "@/features/articles/service";
import { ArticleEditorForm } from "@/components/admin/article-editor-form";

export const dynamic = "force-dynamic";

export default async function EditAdminArticlePage({
  params,
}: {
  params: { id: string };
}) {
  const [article, categories] = await Promise.all([
    getArticleByIdAdmin(params.id),
    listAllArticleCategoriesAdmin(),
  ]);
  if (!article) notFound();

  return <ArticleEditorForm initialArticle={article} categories={categories} />;
}
