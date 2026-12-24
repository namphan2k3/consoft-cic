/**
 * Normalizes HTML pasted from external websites/CMS into TipTap RichTextEditor
 * so headings, anchor IDs, tables, lists, links, and images survive intact
 * while stripping UI chrome (buttons, SVGs, empty decorative spans, scripts).
 */
export function transformPastedRichHtml(html: string): string {
  if (!html) return "";
  let s = html;

  // Strip scripts, styles, noscript, interactive UI chrome and raw SVG icons
  s = s.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
  s = s.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "");
  s = s.replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, "");
  s = s.replace(/<button\b[^>]*>[\s\S]*?<\/button>/gi, "");
  s = s.replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi, "");

  // Remove empty decorative dot/spacer spans commonly used inside custom <ul><li>
  s = s.replace(/<span\b[^>]*>\s*<\/span>/gi, "");

  // Preserve pasted <h1> as <h2> so title hierarchy isn't flattened to <p>
  s = s.replace(/<h1(\b[^>]*)>([\s\S]*?)<\/h1>/gi, "<h2$1>$2</h2>");

  // Clean malformed inline CSS fragments like `margin-left:!important`
  s = s.replace(/margin-left\s*:\s*!important\s*;?/gi, "");
  s = s.replace(/\sstyle="\s*"/gi, "");

  return s.trim();
}

/**
 * Wraps standalone <table> elements in a scrollable container for safe responsive
 * display outside the editor without breaking full-width table layout.
 */
export function wrapTablesForScroll(html: string): string {
  if (!html || !/<table\b/i.test(html)) return html;
  if (html.includes("cic-table-scroll")) return html;
  return html.replace(
    /<table\b[\s\S]*?<\/table>/gi,
    (tableHtml) => `<div class="cic-table-scroll">${tableHtml}</div>`,
  );
}
