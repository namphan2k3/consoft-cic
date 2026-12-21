import { sanitizeHtml } from "@/lib/sanitize-html";

interface SafeHtmlProps {
  html: string;
  className?: string;
}

export function SafeHtml({ html, className = "" }: SafeHtmlProps) {
  const clean = sanitizeHtml(html);
  if (!clean) return null;
  return (
    <div
      className={`legacy-html-content text-body-std text-ink-body ${className}`}
      dangerouslySetInnerHTML={{ __html: clean }}
    />
  );
}
