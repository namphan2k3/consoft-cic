import type { Metadata } from "next";
import { ProductsHubView } from "@/components/pages/products-hub-view";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Software Products",
  alternates: { canonical: "/en/products", languages: { vi: "/san-pham", en: "/en/products" } },
};

export default function EnglishProductsHubPage() {
  return <ProductsHubView locale="en" />;
}
