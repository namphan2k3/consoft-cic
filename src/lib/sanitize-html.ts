/**
 * Safe HTML sanitizer & strict 3-provider embed parser (YouTube, Google Maps, Facebook ONLY).
 * Strips <script>, <style>, inline event handlers, and javascript:/vbscript: URLs.
 */
export type EmbedProvider = "youtube" | "google_maps" | "facebook";
export type EmbedAspect = "16x9" | "4x3" | "tall";

export interface ParsedEmbedResult {
  provider: EmbedProvider;
  src: string;
  defaultAspect: EmbedAspect;
}

const YOUTUBE_HOST_RE = /^(?:www\.|m\.)?(?:youtube\.com|youtube-nocookie\.com|youtu\.be)$/i;
const GOOGLE_MAPS_HOST_RE = /^(?:www\.)?google\.com$/i;
const MAPS_GOOGLE_HOST_RE = /^maps\.google\.com$/i;
const FACEBOOK_HOST_RE = /^(?:www\.|web\.|m\.)?facebook\.com$/i;
const FB_WATCH_HOST_RE = /^(?:www\.)?fb\.watch$/i;

function isAllowedIframeSrc(rawSrc: string): boolean {
  const trimmed = rawSrc.trim().replace(/&amp;/g, "&");
  if (!trimmed) return false;
  const normalized = trimmed.startsWith("//") ? `https:${trimmed}` : trimmed;
  if (extractYouTubeVideoId(normalized)) return true;
  let parsed: URL;
  try {
    parsed = new URL(normalized);
  } catch {
    return false;
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return false;
  const host = parsed.hostname.toLowerCase();
  if (GOOGLE_MAPS_HOST_RE.test(host) && parsed.pathname.startsWith("/maps/embed")) {
    return true;
  }
  if (
    (MAPS_GOOGLE_HOST_RE.test(host) || GOOGLE_MAPS_HOST_RE.test(host)) &&
    parsed.pathname.startsWith("/maps") &&
    parsed.searchParams.get("output") === "embed"
  ) {
    return true;
  }
  if (
    FACEBOOK_HOST_RE.test(host) &&
    /^\/plugins\/(?:video|post|page)\.php$/i.test(parsed.pathname)
  ) {
    return true;
  }
  return false;
}

export function sanitizeHtml(input: string | null | undefined): string {
  if (!input) return "";
  let s = input;

  // Remove script, style, object, embed tags with body
  s = s.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
  s = s.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "");
  s = s.replace(/<object\b[^>]*>[\s\S]*?<\/object>/gi, "");
  s = s.replace(/<embed\b[^>]*>/gi, "");

  // Remove inline event handlers (on*=)
  s = s.replace(/\s+on[a-z]+\s*=\s*"[^"]*"/gi, "");
  s = s.replace(/\s+on[a-z]+\s*=\s*'[^']*'/gi, "");
  s = s.replace(/\s+on[a-z]+\s*=\s*[^\s>]+/gi, "");

  // Neutralize javascript: and vbscript: URLs
  s = s.replace(
    /(href|src)\s*=\s*(["'])\s*(?:javascript|vbscript):[^"']*\2/gi,
    '$1=$2#$2',
  );

  // Strip disallowed iframe embeds (allow YouTube, Google Maps, Facebook ONLY)
  s = s.replace(/<iframe\b[^>]*>[\s\S]*?<\/iframe>/gi, (match) => {
    const srcMatch = match.match(/src\s*=\s*["']([^"']+)["']/i);
    const rawSrc = srcMatch?.[1]?.trim() ?? "";
    return isAllowedIframeSrc(rawSrc) ? match : "";
  });

  // Normalize legacy absolute consoft.vn upload paths to local /uploads/
  s = s.replace(/https?:\/\/(?:www\.)?consoft\.vn\/uploads\//gi, "/uploads/");

  return s.trim();
}

export function sanitizeVideoEmbed(input: string | null | undefined): string {
  if (!input) return "";
  const cleaned = sanitizeHtml(input);
  const iframes = cleaned.match(/<iframe\b[^>]*>[\s\S]*?<\/iframe>/gi) ?? [];
  return iframes.join("\n");
}

/**
 * Extracts a safe YouTube video ID from watch, short, embed, or shorts URLs.
 */
export function extractYouTubeVideoId(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  let normalized = trimmed;
  if (normalized.startsWith("//")) {
    normalized = `https:${normalized}`;
  } else if (
    /^(?:www\.|m\.)?(?:youtube\.com|youtube-nocookie\.com|youtu\.be)\//i.test(
      normalized,
    )
  ) {
    normalized = `https://${normalized}`;
  }
  let parsed: URL;
  try {
    parsed = new URL(normalized);
  } catch {
    return null;
  }
  if (!YOUTUBE_HOST_RE.test(parsed.hostname)) return null;
  const host = parsed.hostname.toLowerCase().replace(/^(?:www\.|m\.)/, "");
  let id = "";
  if (host === "youtu.be") {
    id = parsed.pathname.split("/").filter(Boolean)[0] ?? "";
  } else if (parsed.pathname === "/watch") {
    id = parsed.searchParams.get("v") ?? "";
  } else if (parsed.pathname.startsWith("/embed/")) {
    id = parsed.pathname.slice("/embed/".length).split("/")[0] ?? "";
  } else if (parsed.pathname.startsWith("/shorts/")) {
    id = parsed.pathname.slice("/shorts/".length).split("/")[0] ?? "";
  }
  return /^[a-zA-Z0-9_-]{6,20}$/.test(id) ? id : null;
}

function normalizeCandidateUrl(raw: string): string | null {
  let s = raw.trim().replace(/&amp;/g, "&");
  if (!s) return null;

  // Extract src from pasted <iframe> snippet if present
  if (/<iframe\b/i.test(s)) {
    const m = s.match(/\bsrc\s*=\s*(?:["']([^"']+)["']|([^\s>]+))/i);
    if (!m) return null;
    s = (m[1] ?? m[2] ?? "").trim().replace(/&amp;/g, "&");
  }

  if (s.startsWith("//")) {
    s = `https:${s}`;
  } else if (
    /^(?:www\.|web\.|m\.)?(?:youtube\.com|youtube-nocookie\.com|youtu\.be|google\.com\/maps|maps\.google\.com|maps\.app\.goo\.gl|goo\.gl\/maps|facebook\.com|fb\.watch)\b/i.test(
      s,
    )
  ) {
    s = `https://${s}`;
  }

  return s;
}

function parseGoogleMapsUrl(parsed: URL): { ok: true; embed: ParsedEmbedResult } | { ok: false; error: string } | null {
  const host = parsed.hostname.toLowerCase();
  if (host === "maps.app.goo.gl" || (host === "goo.gl" && parsed.pathname.startsWith("/maps"))) {
    return {
      ok: false,
      error:
        "Vui lòng mở link rút gọn trên trình duyệt rồi sao chép đường dẫn đầy đủ (google.com/maps/...) hoặc mã nhúng <iframe> từ nút Chia sẻ → Nhúng bản đồ.",
    };
  }

  const isGoogleMaps =
    (GOOGLE_MAPS_HOST_RE.test(host) && parsed.pathname.startsWith("/maps")) ||
    MAPS_GOOGLE_HOST_RE.test(host);
  if (!isGoogleMaps) return null;

  // Already a valid Google Maps embed URL
  if (parsed.pathname.startsWith("/maps/embed")) {
    return {
      ok: true,
      embed: {
        provider: "google_maps",
        src: parsed.toString(),
        defaultAspect: "4x3",
      },
    };
  }

  if (parsed.searchParams.get("output") === "embed") {
    return {
      ok: true,
      embed: {
        provider: "google_maps",
        src: `https://maps.google.com/maps${parsed.search}`,
        defaultAspect: "4x3",
      },
    };
  }

  // Convert standard Google Maps place/search/coordinates URL into embed URL
  const qParam = parsed.searchParams.get("q") || parsed.searchParams.get("query");
  if (qParam) {
    return {
      ok: true,
      embed: {
        provider: "google_maps",
        src: `https://maps.google.com/maps?q=${encodeURIComponent(qParam)}&output=embed`,
        defaultAspect: "4x3",
      },
    };
  }

  const placeMatch = parsed.pathname.match(/\/maps\/place\/([^/]+)/i);
  if (placeMatch?.[1]) {
    const place = decodeURIComponent(placeMatch[1].replace(/\+/g, " "));
    return {
      ok: true,
      embed: {
        provider: "google_maps",
        src: `https://maps.google.com/maps?q=${encodeURIComponent(place)}&output=embed`,
        defaultAspect: "4x3",
      },
    };
  }

  const searchMatch = parsed.pathname.match(/\/maps\/search\/([^/]+)/i);
  if (searchMatch?.[1]) {
    const query = decodeURIComponent(searchMatch[1].replace(/\+/g, " "));
    return {
      ok: true,
      embed: {
        provider: "google_maps",
        src: `https://maps.google.com/maps?q=${encodeURIComponent(query)}&output=embed`,
        defaultAspect: "4x3",
      },
    };
  }

  const coordMatch = parsed.pathname.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
  if (coordMatch?.[1] && coordMatch?.[2]) {
    return {
      ok: true,
      embed: {
        provider: "google_maps",
        src: `https://maps.google.com/maps?q=${coordMatch[1]},${coordMatch[2]}&output=embed`,
        defaultAspect: "4x3",
      },
    };
  }

  return {
    ok: false,
    error:
      "Không nhận diện được vị trí Google Maps. Vui lòng dán mã nhúng <iframe> từ mục Chia sẻ → Nhúng bản đồ.",
  };
}

function parseFacebookUrl(parsed: URL): { ok: true; embed: ParsedEmbedResult } | null {
  const host = parsed.hostname.toLowerCase();
  const isFb = FACEBOOK_HOST_RE.test(host) || FB_WATCH_HOST_RE.test(host);
  if (!isFb) return null;

  // Already a Facebook plugin iframe URL
  const pluginMatch = parsed.pathname.match(/^\/plugins\/(video|post|page)\.php$/i);
  if (FACEBOOK_HOST_RE.test(host) && pluginMatch) {
    const kind = pluginMatch[1].toLowerCase();
    const normalized = new URL(parsed.toString());
    normalized.protocol = "https:";
    normalized.hostname = "www.facebook.com";
    return {
      ok: true,
      embed: {
        provider: "facebook",
        src: normalized.toString(),
        defaultAspect: kind === "video" ? "16x9" : "tall",
      },
    };
  }

  // Video / Watch / Reel / fb.watch
  const isVideo =
    FB_WATCH_HOST_RE.test(host) ||
    /\/(?:videos|reel|watch)\b/i.test(parsed.pathname);
  const href = encodeURIComponent(parsed.toString());
  if (isVideo) {
    return {
      ok: true,
      embed: {
        provider: "facebook",
        src: `https://www.facebook.com/plugins/video.php?href=${href}&show_text=false&width=560`,
        defaultAspect: "16x9",
      },
    };
  }

  // Post / Photo / Share / Page
  return {
    ok: true,
    embed: {
      provider: "facebook",
      src: `https://www.facebook.com/plugins/post.php?href=${href}&show_text=true&width=500`,
      defaultAspect: "tall",
    },
  };
}

/**
 * Validates and converts a raw URL OR pasted <iframe> snippet into a safe embed.
 * STRICTLY allows YouTube, Google Maps, and Facebook ONLY.
 */
export function parseSafeEmbedInput(
  raw: string,
): { ok: true; embed: ParsedEmbedResult } | { ok: false; error: string } {
  const candidate = normalizeCandidateUrl(raw);
  if (!candidate) {
    return {
      ok: false,
      error: "Vui lòng dán đường dẫn hoặc mã nhúng <iframe> từ YouTube, Google Maps hoặc Facebook.",
    };
  }

  // YouTube first
  const ytId = extractYouTubeVideoId(candidate);
  if (ytId) {
    return {
      ok: true,
      embed: {
        provider: "youtube",
        src: `https://www.youtube-nocookie.com/embed/${ytId}`,
        defaultAspect: "16x9",
      },
    };
  }

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return {
      ok: false,
      error: "Đường dẫn hoặc mã <iframe> không hợp lệ.",
    };
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return {
      ok: false,
      error: "Chỉ hỗ trợ nhúng từ YouTube, Google Maps hoặc Facebook.",
    };
  }

  const maps = parseGoogleMapsUrl(parsed);
  if (maps) return maps;

  const fb = parseFacebookUrl(parsed);
  if (fb) return fb;

  return {
    ok: false,
    error: "Chỉ hỗ trợ nhúng từ YouTube, Google Maps hoặc Facebook.",
  };
}

/**
 * Extracts unique, safe YouTube video IDs from iframe HTML snippets and/or raw URLs.
 */
export function extractYouTubeEmbedIds(input: string | null | undefined): string[] {
  if (!input) return [];
  const seen = new Set<string>();
  const ids: string[] = [];
  const addId = (candidate: string | null) => {
    if (candidate && !seen.has(candidate)) {
      seen.add(candidate);
      ids.push(candidate);
    }
  };

  const iframeSrcRe = /<iframe\b[^>]*\bsrc\s*=\s*["']([^"']+)["'][^>]*>/gi;
  let m: RegExpExecArray | null;
  while ((m = iframeSrcRe.exec(input)) !== null) {
    addId(extractYouTubeVideoId(m[1] ?? ""));
  }

  const stripped = input.replace(/<[^>]+>/g, " ");
  for (const token of stripped.split(/\s+/)) {
    if (!token) continue;
    addId(extractYouTubeVideoId(token));
  }

  return ids;
}

export function buildYouTubeEmbedHtml(videoIds: string[]): string {
  const seen = new Set<string>();
  const iframes: string[] = [];
  for (const rawId of videoIds) {
    const id = rawId.trim();
    if (!/^[a-zA-Z0-9_-]{6,20}$/.test(id) || seen.has(id)) continue;
    seen.add(id);
    iframes.push(
      `<iframe width="560" height="315" src="https://www.youtube-nocookie.com/embed/${id}" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen=""></iframe>`,
    );
  }
  return iframes.join("\n");
}

/**
 * Accepts single/multiple raw YouTube URLs OR iframe HTML snippets
 * and returns sanitized YouTube embed iframe(s) (or "" if empty/unsafe).
 */
export function normalizeVideoEmbedInput(input: string | null | undefined): string {
  if (!input) return "";
  const trimmed = input.trim();
  if (!trimmed) return "";

  const ids = extractYouTubeEmbedIds(trimmed);
  if (ids.length > 0) {
    return buildYouTubeEmbedHtml(ids);
  }

  if (/<iframe\b/i.test(trimmed)) {
    return sanitizeVideoEmbed(trimmed);
  }

  return "";
}

export function isSafeLinkUrl(raw: string): boolean {
  const s = raw.trim();
  if (!s) return false;
  if (s.startsWith("/") || s.startsWith("#")) return !s.startsWith("//");
  return /^(?:https?:\/\/|mailto:|tel:)/i.test(s);
}

export function isSafeImageUrl(raw: string): boolean {
  const s = raw.trim();
  if (!s) return false;
  if (s.startsWith("/")) return !s.startsWith("//");
  return /^https?:\/\//i.test(s);
}
