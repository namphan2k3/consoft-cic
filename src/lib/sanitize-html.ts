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
  let normalized = trimmed;
  if (normalized.startsWith("//")) {
    normalized = `https:${normalized}`;
  } else if (/^(?:www\.)?(?:youtube\.com|youtube-nocookie\.com|m\.youtube\.com|youtu\.be)\//i.test(normalized)) {
    normalized = `https://${normalized}`;
  }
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

  // Extract from iframe src attributes first
  const iframeSrcRe = /<iframe\b[^>]*\bsrc\s*=\s*["']([^"']+)["'][^>]*>/gi;
  let m: RegExpExecArray | null;
  while ((m = iframeSrcRe.exec(input)) !== null) {
    addId(extractYouTubeVideoId(m[1] ?? ""));
  }

  // Extract from standalone URLs (ignore HTML tag fragments)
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
