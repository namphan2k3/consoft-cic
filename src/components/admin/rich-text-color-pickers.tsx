"use client";

import type { Editor } from "@tiptap/react";
import { Highlighter, Palette } from "lucide-react";

const TEXT_COLOR_SWATCHES = [
  { hex: "#0F172A", label: "Đen" },
  { hex: "#475569", label: "Xám" },
  { hex: "#EA580C", label: "Cam CIC" },
  { hex: "#0B1B36", label: "Xanh đậm CIC" },
  { hex: "#DC2626", label: "Đỏ" },
  { hex: "#2563EB", label: "Xanh dương" },
  { hex: "#16A34A", label: "Xanh lá" },
  { hex: "#7C3AED", label: "Tím" },
];

const HIGHLIGHT_SWATCHES = [
  { hex: "#FEF08A", label: "Vàng nhạt" },
  { hex: "#FFEDD5", label: "Cam nhạt" },
  { hex: "#DCFCE7", label: "Xanh lá nhạt" },
  { hex: "#DBEAFE", label: "Xanh dương nhạt" },
  { hex: "#FCE7F3", label: "Hồng nhạt" },
];

interface RichTextColorPickersProps {
  editor: Editor | null;
  sourceMode: boolean;
  openMenu: "color" | "highlight" | null;
  onToggleMenu: (menu: "color" | "highlight") => void;
  onCloseMenu: () => void;
}

export function RichTextColorPickers({
  editor,
  sourceMode,
  openMenu,
  onToggleMenu,
  onCloseMenu,
}: RichTextColorPickersProps) {
  const currentColor = String(editor?.getAttributes("textStyle").color ?? "");
  const currentHighlight = String(editor?.getAttributes("highlight").color ?? "");

  return (
    <>
      <div className="relative">
        <button
          type="button"
          disabled={sourceMode}
          title="Màu chữ"
          aria-label="Màu chữ"
          aria-expanded={openMenu === "color"}
          onClick={() => onToggleMenu("color")}
          className="flex h-8 w-8 flex-col items-center justify-center border border-transparent text-brand-navy hover:border-line hover:bg-surface-editorial disabled:opacity-35"
        >
          <Palette className="h-3.5 w-3.5" strokeWidth={1.9} />
          <span
            className="mt-0.5 h-[3px] w-4"
            style={{ backgroundColor: currentColor || "#0F172A" }}
          />
        </button>
        {openMenu === "color" && (
          <div className="absolute left-0 top-9 z-40 w-48 border border-line bg-white p-2.5 shadow-card">
            <p className="mb-1.5 text-[11px] font-bold text-brand-navy">Màu chữ nhanh</p>
            <div className="grid grid-cols-4 gap-1.5">
              {TEXT_COLOR_SWATCHES.map((s) => (
                <button
                  key={s.hex}
                  type="button"
                  title={s.label}
                  aria-label={`Chọn màu ${s.label}`}
                  onClick={() => {
                    editor?.chain().focus().setColor(s.hex).run();
                    onCloseMenu();
                  }}
                  className="h-6 w-full border border-line-input transition-transform hover:scale-105"
                  style={{ backgroundColor: s.hex }}
                />
              ))}
            </div>
            <div className="mt-2 flex items-center justify-between gap-2 border-t border-line pt-2">
              <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11.5px] font-semibold text-ink-body">
                <span>Tùy chọn</span>
                <input
                  type="color"
                  aria-label="Chọn màu chữ tùy ý"
                  value={currentColor || "#0F172A"}
                  onChange={(e) => editor?.chain().focus().setColor(e.target.value).run()}
                  className="h-6 w-6 cursor-pointer border border-line bg-white p-0"
                />
              </label>
              <button
                type="button"
                onClick={() => {
                  editor?.chain().focus().unsetColor().run();
                  onCloseMenu();
                }}
                className="text-[11.5px] font-semibold text-brand-primary hover:underline"
              >
                Mặc định
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="relative">
        <button
          type="button"
          disabled={sourceMode}
          title="Tô sáng nền chữ"
          aria-label="Tô sáng nền chữ"
          aria-expanded={openMenu === "highlight"}
          onClick={() => onToggleMenu("highlight")}
          className={`flex h-8 w-8 flex-col items-center justify-center border text-brand-navy hover:border-line hover:bg-surface-editorial disabled:opacity-35 ${
            editor?.isActive("highlight")
              ? "border-brand-primary bg-brand-primary-light"
              : "border-transparent"
          }`}
        >
          <Highlighter className="h-3.5 w-3.5" strokeWidth={1.9} />
          <span
            className="mt-0.5 h-[3px] w-4"
            style={{ backgroundColor: currentHighlight || "#FEF08A" }}
          />
        </button>
        {openMenu === "highlight" && (
          <div className="absolute left-0 top-9 z-40 w-44 border border-line bg-white p-2.5 shadow-card">
            <p className="mb-1.5 text-[11px] font-bold text-brand-navy">Màu tô sáng chữ</p>
            <div className="flex items-center gap-1.5">
              {HIGHLIGHT_SWATCHES.map((s) => (
                <button
                  key={s.hex}
                  type="button"
                  title={s.label}
                  aria-label={`Tô sáng ${s.label}`}
                  onClick={() => {
                    editor?.chain().focus().toggleHighlight({ color: s.hex }).run();
                    onCloseMenu();
                  }}
                  className="h-6 flex-1 border border-line-input transition-transform hover:scale-105"
                  style={{ backgroundColor: s.hex }}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                editor?.chain().focus().unsetHighlight().run();
                onCloseMenu();
              }}
              className="mt-2 w-full border-t border-line pt-1.5 text-center text-[11.5px] font-semibold text-brand-primary hover:underline"
            >
              Bỏ tô sáng
            </button>
          </div>
        )}
      </div>
    </>
  );
}
