const STRIPPED_STYLE_PROPS = new Set([
  "font-family",
  "font-size",
  "line-height",
  "letter-spacing",
  "background-color",
  "background",
  "box-sizing",
  "margin",
  "margin-top",
  "margin-bottom",
  "margin-left",
  "margin-right",
  "padding",
  "padding-top",
  "padding-bottom",
  "padding-left",
  "padding-right",
  "border",
]);

function filterInlineStyle(rawStyle: string, tagName: string): string {
  const lowerTag = tagName.toLowerCase();
  const isMark = lowerTag === "mark";
  const isList = lowerTag === "ol" || lowerTag === "ul";
  const kept: string[] = [];
  for (const decl of rawStyle.split(";")) {
    const colon = decl.indexOf(":");
    if (colon <= 0) continue;
    const prop = decl.slice(0, colon).trim().toLowerCase();
    const val = decl.slice(colon + 1).trim();
    if (!prop || !val) continue;
    if (val === "!important") continue;
    if (isMark && prop === "background-color") {
      kept.push(`${prop}: ${val}`);
      continue;
    }
    if (isList && prop === "list-style-type") {
      kept.push(`${prop}: ${val}`);
      continue;
    }
    if (STRIPPED_STYLE_PROPS.has(prop)) continue;
    kept.push(`${prop}: ${val}`);
  }
  return kept.join("; ");
}

/**
 * Normalizes HTML pasted from external websites/CMS into TipTap RichTextEditor
 * so headings, anchor IDs, tables, lists, links, and images survive intact
 * while locking font/spacing to the site's uniform editorial stylesheet.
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

  // Strip foreign inline typography/spacing/background styles while keeping text-align, color,
  // <mark> background-color, and <ol>/<ul> list-style-type.
  s = s.replace(
    /<([a-z][a-z0-9]*)\b([^>]*?)>/gi,
    (fullMatch, tagName: string, attrs: string) => {
      if (!/\sstyle\s*=/i.test(attrs)) return fullMatch;
      const nextAttrs = attrs.replace(
        /\sstyle\s*=\s*(["'])([\s\S]*?)\1/gi,
        (_m, quote: string, body: string) => {
          const cleaned = filterInlineStyle(body, tagName);
          return cleaned ? ` style=${quote}${cleaned}${quote}` : "";
        },
      );
      return `<${tagName}${nextAttrs}>`;
    },
  );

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
