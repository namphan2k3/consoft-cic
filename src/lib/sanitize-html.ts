/**
 * Safe HTML sanitizer for migrated legacy CKEditor content.
 * Strips <script>, <style>, inline event handlers, and javascript:/data: URLs.
 * Restricts <iframe> embeds to YouTube only.
 */
const ALLOWED_IFRAME_HOST_RE =
  /^https?:\/\/(?:www\.)?(?:youtube\.com|youtube-nocookie\.com|youtu\.be)\//i;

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

  // Strip disallowed iframe embeds (keep YouTube only)
  s = s.replace(/<iframe\b[^>]*>[\s\S]*?<\/iframe>/gi, (match) => {
    const srcMatch = match.match(/src\s*=\s*["']([^"']+)["']/i);
    const rawSrc = srcMatch?.[1]?.trim() ?? "";
    const normalized = rawSrc.startsWith("//") ? `https:${rawSrc}` : rawSrc;
    return ALLOWED_IFRAME_HOST_RE.test(normalized) ? match : "";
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
  const normalized = trimmed.startsWith("//") ? `https:${trimmed}` : trimmed;
  let parsed: URL;
  try {
    parsed = new URL(normalized);
  } catch {
    return null;
  }
  const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
  let id = "";
  if (host === "youtu.be") {
    id = parsed.pathname.split("/").filter(Boolean)[0] ?? "";
  } else if (host === "youtube.com" || host === "youtube-nocookie.com" || host === "m.youtube.com") {
    if (parsed.pathname === "/watch") {
      id = parsed.searchParams.get("v") ?? "";
    } else if (parsed.pathname.startsWith("/embed/")) {
      id = parsed.pathname.slice("/embed/".length).split("/")[0] ?? "";
    } else if (parsed.pathname.startsWith("/shorts/")) {
      id = parsed.pathname.slice("/shorts/".length).split("/")[0] ?? "";
    }
  } else {
    return null;
  }
  return /^[a-zA-Z0-9_-]{6,20}$/.test(id) ? id : null;
}

/**
 * Accepts EITHER a raw YouTube URL (watch/youtu.be/embed/shorts) OR an iframe HTML snippet
 * and returns a sanitized YouTube embed iframe (or "" if empty/unsafe).
 */
export function normalizeVideoEmbedInput(input: string | null | undefined): string {
  if (!input) return "";
  const trimmed = input.trim();
  if (!trimmed) return "";

  if (/<iframe\b/i.test(trimmed)) {
    return sanitizeVideoEmbed(trimmed);
  }

  const videoId = extractYouTubeVideoId(trimmed);
  if (!videoId) return "";

  return `<iframe width="560" height="315" src="https://www.youtube-nocookie.com/embed/${videoId}" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen=""></iframe>`;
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
