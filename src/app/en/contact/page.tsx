import type { Metadata } from "next";
import { ContactView } from "@/components/pages/contact-view";

export const metadata: Metadata = {
  title: "Contact",
  alternates: { canonical: "/en/contact", languages: { vi: "/lien-he", en: "/en/contact" } },
};

export default function EnglishContactPage() {
  return <ContactView locale="en" />;
}
