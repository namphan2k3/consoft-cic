"use client";

interface AdminBilingualTabsProps {
  value: "vi" | "en";
  onChange: (lang: "vi" | "en") => void;
  hasEnContent?: boolean;
}

export function AdminBilingualTabs({
  value,
  onChange,
  hasEnContent = false,
}: AdminBilingualTabsProps) {
  return (
    <div
      role="tablist"
      aria-label="Chọn ngôn ngữ soạn thảo"
      className="inline-flex border border-line bg-surface-soft p-0.5"
    >
      <button
        type="button"
        role="tab"
        aria-selected={value === "vi"}
        onClick={() => onChange("vi")}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[12.5px] font-semibold transition-colors ${
          value === "vi"
            ? "bg-white text-brand-navy shadow-sm"
            : "text-ink-muted hover:text-brand-navy"
        }`}
      >
        <span>Tiếng Việt</span>
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={value === "en"}
        onClick={() => onChange("en")}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[12.5px] font-semibold transition-colors ${
          value === "en"
            ? "bg-white text-brand-navy shadow-sm"
            : "text-ink-muted hover:text-brand-navy"
        }`}
      >
        <span>English</span>
        <span
          title={hasEnContent ? "Đã có nội dung tiếng Anh" : "Chưa nhập tiếng Anh"}
          className={`h-2 w-2 rounded-full ${
            hasEnContent ? "bg-emerald-500" : "bg-slate-300"
          }`}
        />
      </button>
    </div>
  );
}
