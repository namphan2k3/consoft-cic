import type { Metadata } from "next";
import { SearchView } from "@/components/pages/search-view";

export const metadata: Metadata = {
  title: "Tìm kiếm",
  robots: { index: false, follow: true },
};

export default function SearchPage({
  searchParams,
}: {
  searchParams: { q?: string };
}) {
  return <SearchView locale="vi" query={searchParams.q ?? ""} />;
}
