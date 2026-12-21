import type { Metadata } from "next";
import { ContactView } from "@/components/pages/contact-view";

export const metadata: Metadata = {
  title: "Liên hệ",
  alternates: { canonical: "/lien-he", languages: { vi: "/lien-he", en: "/en/contact" } },
};

export default function ContactPage() {
  return <ContactView locale="vi" />;
}
