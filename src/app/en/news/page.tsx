import type { Metadata } from "next";
import { NewsListView } from "@/components/pages/news-list-view";

export const metadata: Metadata = {
  title: "News",
  alternates: { canonical: "/en/news", languages: { vi: "/tin-tuc", en: "/en/news" } },
};

export default function EnglishNewsPage({
  searchParams,
}: {
  searchParams: { page?: string };
}) {
  const page = Number(searchParams.page) || 1;
  return <NewsListView locale="en" page={page} />;
}
