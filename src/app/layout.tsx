import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { siteConfig } from "@/config/site";
import "./globals.css";

const notoSans = localFont({
  src: [
    {
      path: "./fonts/NotoSans-Regular.ttf",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/NotoSans-Bold.ttf",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-noto-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.companyName} | ${siteConfig.shortName}`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  icons: {
    icon: siteConfig.logos.favicon,
  },
};

export const viewport: Viewport = {
  themeColor: "#0B1B36",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className={notoSans.variable}>
      <body className="font-sans text-ink-primary antialiased">
        <a
          href="#main-content"
          className="absolute left-4 -top-[70px] z-[100] bg-brand-navy px-5 py-3 text-white focus:top-2"
        >
          Đến nội dung chính
        </a>
        {children}
      </body>
    </html>
  );
}
