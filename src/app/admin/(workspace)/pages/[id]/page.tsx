import { notFound } from "next/navigation";
import { getPageByIdAdmin } from "@/features/pages/service";
import { PageEditorForm } from "@/components/admin/page-editor-form";

export const dynamic = "force-dynamic";

export default async function EditAdminPageRoute({
  params,
}: {
  params: { id: string };
}) {
  const page = await getPageByIdAdmin(params.id);
  if (!page) notFound();
  return <PageEditorForm initialPage={page} />;
}
