import type { Metadata } from "next";
import { NewsListView } from "@/components/pages/news-list-view";

export const metadata: Metadata = {
  title: "Tin tức",
  alternates: { canonical: "/tin-tuc", languages: { vi: "/tin-tuc", en: "/en/news" } },
};

export default function NewsPage({
  searchParams,
}: {
  searchParams: { page?: string };
}) {
  const page = Number(searchParams.page) || 1;
  return <NewsListView locale="vi" page={page} />;
}
