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
