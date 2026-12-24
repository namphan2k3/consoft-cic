import { describe, expect, it } from "vitest";
import { parseSafeEmbedInput, sanitizeHtml } from "@/lib/sanitize-html";
import {
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
  buildOrganizationJsonLd,
  buildPageMetadata,
  buildProductJsonLd,
  formatDocumentTitle,
  normalizeSeoTitle,
  parseKeywords,
} from "@/lib/seo-metadata";

describe("Phase 4J – SEO helpers & strict 3-provider embeds (YouTube, Google Maps, Facebook)", () => {
  it("parses and converts valid YouTube URLs and iframe snippets", () => {
    const watch = parseSafeEmbedInput("https://www.youtube.com/watch?v=dQw4w9WgXcQ");
    expect(watch).toEqual({
      ok: true,
      embed: {
        provider: "youtube",
        src: "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ",
        defaultAspect: "16x9",
      },
    });

    const short = parseSafeEmbedInput("https://youtu.be/dQw4w9WgXcQ");
    expect(short.ok && short.embed.src).toBe(
      "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ",
    );

    const iframe = parseSafeEmbedInput(
      '<iframe width="560" height="315" src="https://www.youtube.com/embed/dQw4w9WgXcQ" allowfullscreen></iframe>',
    );
    expect(iframe.ok && iframe.embed.provider).toBe("youtube");
  });

  it("parses Google Maps embed iframes and standard place/coord URLs, rejecting short links", () => {
    const embedIframe = parseSafeEmbedInput(
      '<iframe src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3"></iframe>',
    );
    expect(embedIframe.ok).toBe(true);
    if (embedIframe.ok) {
      expect(embedIframe.embed.provider).toBe("google_maps");
      expect(embedIframe.embed.defaultAspect).toBe("4x3");
    }

    const place = parseSafeEmbedInput(
      "https://www.google.com/maps/place/37+Le+Dai+Hanh,+Ha+Noi/@21.01,105.84,17z",
    );
    expect(place.ok).toBe(true);
    if (place.ok) {
      expect(place.embed.src).toContain("maps.google.com/maps?q=");
      expect(place.embed.src).toContain("output=embed");
    }

    const shortLink = parseSafeEmbedInput("https://maps.app.goo.gl/abc123");
    expect(shortLink.ok).toBe(false);
    if (!shortLink.ok) {
      expect(shortLink.error).toContain("rút gọn");
    }
  });

  it("parses Facebook video/post URLs and plugin iframes", () => {
    const fbVideo = parseSafeEmbedInput(
      "https://www.facebook.com/watch/?v=10153231379946729",
    );
    expect(fbVideo.ok).toBe(true);
    if (fbVideo.ok) {
      expect(fbVideo.embed.provider).toBe("facebook");
      expect(fbVideo.embed.defaultAspect).toBe("16x9");
      expect(fbVideo.embed.src).toContain("facebook.com/plugins/video.php");
    }

    const fbPost = parseSafeEmbedInput(
      "https://www.facebook.com/cic.vn/posts/1234567890",
    );
    expect(fbPost.ok).toBe(true);
    if (fbPost.ok) {
      expect(fbPost.embed.provider).toBe("facebook");
      expect(fbPost.embed.defaultAspect).toBe("tall");
      expect(fbPost.embed.src).toContain("facebook.com/plugins/post.php");
    }

    const fbIframe = parseSafeEmbedInput(
      '<iframe src="https://www.facebook.com/plugins/post.php?href=https%3A%2F%2Fwww.facebook.com%2Fcic.vn%2Fposts%2F1"></iframe>',
    );
    expect(fbIframe.ok && fbIframe.embed.provider).toBe("facebook");
  });

  it("strictly rejects non-allowlisted providers in both parser and sanitizeHtml", () => {
    expect(parseSafeEmbedInput("https://vimeo.com/123456789").ok).toBe(false);
    expect(parseSafeEmbedInput("https://www.tiktok.com/@user/video/123").ok).toBe(false);
    expect(parseSafeEmbedInput("https://evil.example.com/embed").ok).toBe(false);
    expect(parseSafeEmbedInput("javascript:alert(1)").ok).toBe(false);

    const html = [
      '<iframe src="https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ"></iframe>',
      '<iframe src="https://www.google.com/maps/embed?pb=123"></iframe>',
      '<iframe src="https://www.facebook.com/plugins/video.php?href=https%3A%2F%2Fwww.facebook.com%2Fwatch%2F%3Fv%3D1"></iframe>',
      '<iframe src="https://player.vimeo.com/video/123456"></iframe>',
      '<iframe src="https://www.facebook.com/not-a-plugin-page"></iframe>',
      '<iframe src="https://evil.example.com/x"></iframe>',
    ].join("\n");

    const cleaned = sanitizeHtml(html);
    expect(cleaned).toContain("youtube-nocookie.com/embed/dQw4w9WgXcQ");
    expect(cleaned).toContain("google.com/maps/embed?pb=123");
    expect(cleaned).toContain("facebook.com/plugins/video.php");
    expect(cleaned).not.toContain("vimeo.com");
    expect(cleaned).not.toContain("not-a-plugin-page");
    expect(cleaned).not.toContain("evil.example.com");
  });

  it("builds complete OpenGraph, Twitter Card, keywords, and JSON-LD payloads", () => {
    expect(parseKeywords("ETABS, SAP2000; kết cấu")).toEqual([
      "ETABS",
      "SAP2000",
      "kết cấu",
    ]);

    const meta = buildPageMetadata({
      title: "ETABS 22",
      description: "Phần mềm phân tích kết cấu nhà cao tầng",
      keywords: "ETABS, kết cấu",
      imageUrl: "/uploads/etabs.png",
      canonical: "/san-pham/csi/etabs",
      viPath: "/san-pham/csi/etabs",
      enPath: "/en/products/csi/etabs",
      locale: "vi",
    });

    expect(meta.keywords).toEqual(["ETABS", "kết cấu"]);
    expect(meta.alternates?.canonical).toBe("/san-pham/csi/etabs");
    expect(meta.openGraph?.title).toBe("ETABS 22");
    expect(meta.openGraph?.locale).toBe("vi_VN");
    expect(meta.twitter).toMatchObject({ card: "summary_large_image" });

    const org = buildOrganizationJsonLd();
    expect(org.map((x) => x["@type"])).toEqual(["Organization", "WebSite"]);

    const article = buildArticleJsonLd({
      title: "Bài viết kỹ thuật",
      path: "/tin-tuc/bai-viet-ky-thuat",
      publishedAt: "2026-12-24",
    });
    expect(article["@type"]).toBe("Article");

    const product = buildProductJsonLd({
      name: "ETABS",
      path: "/san-pham/csi/etabs",
    });
    expect(product["@type"]).toBe("SoftwareApplication");

    const crumb = buildBreadcrumbJsonLd([
      { name: "Trang chủ", path: "/" },
      { name: "Tin tức", path: "/tin-tuc" },
    ]);
    expect(crumb["@type"]).toBe("BreadcrumbList");
    expect(crumb.itemListElement).toHaveLength(2);
  });

  it("normalizes invisible chars and deduplicates brand suffix in document titles", () => {
    expect(
      normalizeSeoTitle(
        "CIC Technology and Consultancy JSC\u200b  - Keeping pace with technology",
      ),
    ).toBe("CIC Technology and Consultancy JSC - Keeping pace with technology");

    expect(formatDocumentTitle("ETABS 22")).toBe("ETABS 22");
    expect(
      formatDocumentTitle("Glodon Cubicost TMEC: 5D BIM Consoft"),
    ).toEqual({ absolute: "Glodon Cubicost TMEC: 5D BIM Consoft" });
    expect(
      formatDocumentTitle("Liên hệ - Công ty Cổ phần Công nghệ và Tư vấn CIC"),
    ).toEqual({
      absolute: "Liên hệ - Công ty Cổ phần Công nghệ và Tư vấn CIC",
    });
    expect(formatDocumentTitle("Tin tức", { absolute: true })).toEqual({
      absolute: "Tin tức",
    });

    const plainMeta = buildPageMetadata({
      title: "ETABS 22",
      canonical: "/san-pham/csi/etabs",
      locale: "vi",
    });
    expect(plainMeta.title).toBe("ETABS 22");

    const brandMeta = buildPageMetadata({
      title: "Glodon Cubicost TMEC Consoft",
      canonical: "/san-pham/glodon/cubicost-tme",
      locale: "vi",
    });
    expect(brandMeta.title).toEqual({
      absolute: "Glodon Cubicost TMEC Consoft",
    });

    const homeEnMeta = buildPageMetadata({
      title: "Custom Home\u200b",
      canonical: "/en",
      locale: "en",
      absoluteTitle: true,
    });
    expect(homeEnMeta.title).toEqual({ absolute: "Custom Home" });
    expect(homeEnMeta.openGraph?.title).toBe("Custom Home");
    expect(homeEnMeta.twitter?.title).toBe("Custom Home");
    expect(homeEnMeta.description).toContain("Authorized provider of engineering software");
  });
});
