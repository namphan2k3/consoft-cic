import type { Metadata } from "next";
import { ProductsHubView } from "@/components/pages/products-hub-view";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sản phẩm phần mềm",
  alternates: { canonical: "/san-pham", languages: { vi: "/san-pham", en: "/en/products" } },
};

export default function ProductsHubPage() {
  return <ProductsHubView locale="vi" />;
}
