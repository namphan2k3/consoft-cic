import type { Metadata } from "next";
import { SearchView } from "@/components/pages/search-view";

export const metadata: Metadata = {
  title: "Search",
  robots: { index: false, follow: true },
};

export default function EnglishSearchPage({
  searchParams,
}: {
  searchParams: { q?: string };
}) {
  return <SearchView locale="en" query={searchParams.q ?? ""} />;
}
