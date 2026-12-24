"use client";

import { useEffect, useRef, useState } from "react";
import type { Editor } from "@tiptap/react";
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Code2,
  Heading2,
  Heading3,
  Heading4,
  Image as ImageIcon,
  IndentDecrease,
  IndentIncrease,
  Italic,
  Link2,
  List,
  ListOrdered,
  Maximize2,
  Minimize2,
  Minus,
  Pilcrow,
  Quote,
  Redo2,
  RemoveFormatting,
  Strikethrough,
  Subscript,
  Superscript,
  Table as TableIcon,
  Trash2,
  Underline,
  Undo2,
  Unlink,
  Video,
  type LucideIcon,
} from "lucide-react";
import type {
  BulletListStyle,
  OrderedListStyle,
} from "@/lib/rich-text-extensions";
import { RichTextColorPickers } from "./rich-text-color-pickers";

export function ToolBtn({
  active,
  title,
  onClick,
  Icon,
  disabled,
}: {
  active?: boolean;
  title: string;
  onClick: () => void;
  Icon: LucideIcon;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      disabled={disabled}
      onClick={onClick}
      className={`flex h-8 w-8 items-center justify-center border text-[12px] transition-colors disabled:opacity-35 ${
        active
          ? "border-brand-primary bg-brand-primary text-white"
          : "border-transparent text-brand-navy hover:border-line hover:bg-surface-editorial"
      }`}
    >
      <Icon className="h-4 w-4" strokeWidth={1.9} />
    </button>
  );
}

function TableActionBtn({
  label,
  onClick,
  danger,
}: {
  label: string;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`h-7 border px-2 text-[11.5px] font-semibold transition-colors ${
        danger
          ? "border-red-200 bg-white text-red-600 hover:border-red-500 hover:bg-red-50"
          : "border-line-input bg-white text-brand-navy hover:border-brand-primary hover:text-brand-primary"
      }`}
    >
      {label}
    </button>
  );
}

interface RichTextToolbarProps {
  editor: Editor | null;
  sourceMode: boolean;
  fullscreen: boolean;
  onToggleSource: () => void;
  onToggleFullscreen: () => void;
  onOpenDialog: (mode: "link" | "image" | "embed") => void;
}

export function RichTextToolbar({
  editor,
  sourceMode,
  fullscreen,
  onToggleSource,
  onToggleFullscreen,
  onOpenDialog,
}: RichTextToolbarProps) {
  const [openMenu, setOpenMenu] = useState<"color" | "highlight" | null>(null);
  const menuWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!openMenu) return;
    const onDocClick = (e: MouseEvent) => {
      if (
        menuWrapRef.current &&
        !menuWrapRef.current.contains(e.target as Node)
      ) {
        setOpenMenu(null);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [openMenu]);

  const inTable = Boolean(editor?.isActive("table")) && !sourceMode;
  const inBulletList = Boolean(editor?.isActive("bulletList")) && !sourceMode;
  const inOrderedList = Boolean(editor?.isActive("orderedList")) && !sourceMode;
  const currentBulletStyle = String(
    editor?.getAttributes("bulletList").listStyle ?? "disc",
  ) as BulletListStyle;
  const currentOrderedStyle = String(
    editor?.getAttributes("orderedList").listStyle ?? "decimal",
  ) as OrderedListStyle;
  const currentOrderedStart = Number(
    editor?.getAttributes("orderedList").start ?? 1,
  );

  const applyBulletStyle = (style: BulletListStyle) => {
    if (!editor) return;
    if (!editor.isActive("bulletList")) {
      editor
        .chain()
        .focus()
        .toggleBulletList()
        .updateAttributes("bulletList", { listStyle: style })
        .run();
    } else {
      editor.chain().focus().updateAttributes("bulletList", { listStyle: style }).run();
    }
  };

  const applyOrderedStyle = (style: OrderedListStyle) => {
    if (!editor) return;
    if (!editor.isActive("orderedList")) {
      editor
        .chain()
        .focus()
        .toggleOrderedList()
        .updateAttributes("orderedList", { listStyle: style })
        .run();
    } else {
      editor.chain().focus().updateAttributes("orderedList", { listStyle: style }).run();
    }
  };

  return (
    <>
      <div
        ref={menuWrapRef}
        className="flex flex-wrap items-center gap-0.5 border-b border-line bg-surface-soft px-2 py-1.5"
      >
        <ToolBtn title="Hoàn tác" Icon={Undo2} disabled={!editor?.can().undo() || sourceMode} onClick={() => editor?.chain().focus().undo().run()} />
        <ToolBtn title="Làm lại" Icon={Redo2} disabled={!editor?.can().redo() || sourceMode} onClick={() => editor?.chain().focus().redo().run()} />
        <span className="mx-1 h-5 w-px bg-line" />
        <ToolBtn title="Đoạn văn" Icon={Pilcrow} disabled={sourceMode} active={editor?.isActive("paragraph")} onClick={() => editor?.chain().focus().setParagraph().run()} />
        <ToolBtn title="Tiêu đề H2" Icon={Heading2} disabled={sourceMode} active={editor?.isActive("heading", { level: 2 })} onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()} />
        <ToolBtn title="Tiêu đề H3" Icon={Heading3} disabled={sourceMode} active={editor?.isActive("heading", { level: 3 })} onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()} />
        <ToolBtn title="Tiêu đề H4" Icon={Heading4} disabled={sourceMode} active={editor?.isActive("heading", { level: 4 })} onClick={() => editor?.chain().focus().toggleHeading({ level: 4 }).run()} />
        <span className="mx-1 h-5 w-px bg-line" />
        <ToolBtn title="In đậm" Icon={Bold} disabled={sourceMode} active={editor?.isActive("bold")} onClick={() => editor?.chain().focus().toggleBold().run()} />
        <ToolBtn title="In nghiêng" Icon={Italic} disabled={sourceMode} active={editor?.isActive("italic")} onClick={() => editor?.chain().focus().toggleItalic().run()} />
        <ToolBtn title="Gạch chân" Icon={Underline} disabled={sourceMode} active={editor?.isActive("underline")} onClick={() => editor?.chain().focus().toggleUnderline().run()} />
        <ToolBtn title="Gạch ngang" Icon={Strikethrough} disabled={sourceMode} active={editor?.isActive("strike")} onClick={() => editor?.chain().focus().toggleStrike().run()} />
        <ToolBtn title="Chỉ số trên (x²)" Icon={Superscript} disabled={sourceMode} active={editor?.isActive("superscript")} onClick={() => editor?.chain().focus().toggleSuperscript().run()} />
        <ToolBtn title="Chỉ số dưới (x₂)" Icon={Subscript} disabled={sourceMode} active={editor?.isActive("subscript")} onClick={() => editor?.chain().focus().toggleSubscript().run()} />

        <RichTextColorPickers
          editor={editor}
          sourceMode={sourceMode}
          openMenu={openMenu}
          onToggleMenu={(m) => setOpenMenu((cur) => (cur === m ? null : m))}
          onCloseMenu={() => setOpenMenu(null)}
        />

        <ToolBtn
          title="Xóa định dạng chữ"
          Icon={RemoveFormatting}
          disabled={sourceMode}
          onClick={() => editor?.chain().focus().unsetAllMarks().unsetColor().unsetHighlight().run()}
        />
        <span className="mx-1 h-5 w-px bg-line" />
        <ToolBtn title="Căn trái" Icon={AlignLeft} disabled={sourceMode} active={editor?.isActive({ textAlign: "left" })} onClick={() => editor?.chain().focus().setTextAlign("left").run()} />
        <ToolBtn title="Căn giữa" Icon={AlignCenter} disabled={sourceMode} active={editor?.isActive({ textAlign: "center" })} onClick={() => editor?.chain().focus().setTextAlign("center").run()} />
        <ToolBtn title="Căn phải" Icon={AlignRight} disabled={sourceMode} active={editor?.isActive({ textAlign: "right" })} onClick={() => editor?.chain().focus().setTextAlign("right").run()} />
        <ToolBtn title="Căn đều" Icon={AlignJustify} disabled={sourceMode} active={editor?.isActive({ textAlign: "justify" })} onClick={() => editor?.chain().focus().setTextAlign("justify").run()} />
        <span className="mx-1 h-5 w-px bg-line" />

        {/* Bullet List + Style */}
        <ToolBtn title="Danh sách chấm" Icon={List} disabled={sourceMode} active={inBulletList} onClick={() => editor?.chain().focus().toggleBulletList().run()} />
        <select
          disabled={sourceMode}
          aria-label="Kiểu danh sách chấm"
          title="Chọn kiểu dấu đầu dòng"
          value={currentBulletStyle}
          onChange={(e) => applyBulletStyle(e.target.value as BulletListStyle)}
          className="h-7 appearance-auto border border-line-input bg-white px-1 text-[11.5px] font-semibold text-brand-navy disabled:opacity-35"
        >
          <option value="disc">• Chấm</option>
          <option value="circle">◦ Vòng</option>
          <option value="square">▪ Vuông</option>
        </select>

        {/* Ordered List + Style + Start */}
        <ToolBtn title="Danh sách số" Icon={ListOrdered} disabled={sourceMode} active={inOrderedList} onClick={() => editor?.chain().focus().toggleOrderedList().run()} />
        <select
          disabled={sourceMode}
          aria-label="Kiểu danh sách số"
          title="Chọn kiểu đánh số"
          value={currentOrderedStyle}
          onChange={(e) => applyOrderedStyle(e.target.value as OrderedListStyle)}
          className="h-7 appearance-auto border border-line-input bg-white px-1 text-[11.5px] font-semibold text-brand-navy disabled:opacity-35"
        >
          <option value="decimal">1, 2, 3</option>
          <option value="lower-alpha">a, b, c</option>
          <option value="upper-alpha">A, B, C</option>
          <option value="lower-roman">i, ii, iii</option>
          <option value="upper-roman">I, II, III</option>
        </select>
        {inOrderedList && (
          <label className="ml-0.5 inline-flex items-center gap-1 text-[11px] font-semibold text-ink-muted" title="Số bắt đầu">
            <span>Từ:</span>
            <input
              type="number"
              min={1}
              max={999}
              aria-label="Số bắt đầu danh sách"
              value={Number.isFinite(currentOrderedStart) && currentOrderedStart >= 1 ? currentOrderedStart : 1}
              onChange={(e) => {
                const start = Math.max(1, Number.parseInt(e.target.value || "1", 10) || 1);
                editor?.chain().focus().updateAttributes("orderedList", { start }).run();
              }}
              className="h-7 w-12 border border-line-input bg-white px-1 text-center text-[11.5px] font-semibold text-brand-navy"
            />
          </label>
        )}

        <ToolBtn
          title="Tăng thụt lề (cấp con)"
          Icon={IndentIncrease}
          disabled={sourceMode || !editor?.can().sinkListItem("listItem")}
          onClick={() => editor?.chain().focus().sinkListItem("listItem").run()}
        />
        <ToolBtn
          title="Giảm thụt lề (cấp cha)"
          Icon={IndentDecrease}
          disabled={sourceMode || !editor?.can().liftListItem("listItem")}
          onClick={() => editor?.chain().focus().liftListItem("listItem").run()}
        />

        <span className="mx-1 h-5 w-px bg-line" />
        <ToolBtn title="Trích dẫn" Icon={Quote} disabled={sourceMode} active={editor?.isActive("blockquote")} onClick={() => editor?.chain().focus().toggleBlockquote().run()} />
        <ToolBtn title="Đường kẻ ngang" Icon={Minus} disabled={sourceMode} onClick={() => editor?.chain().focus().setHorizontalRule().run()} />
        <span className="mx-1 h-5 w-px bg-line" />
        <ToolBtn title="Chèn liên kết" Icon={Link2} disabled={sourceMode} active={editor?.isActive("link")} onClick={() => onOpenDialog("link")} />
        {editor?.isActive("link") && !sourceMode && (
          <ToolBtn title="Gỡ liên kết" Icon={Unlink} onClick={() => editor.chain().focus().unsetLink().run()} />
        )}
        <ToolBtn title="Chèn ảnh" Icon={ImageIcon} disabled={sourceMode} onClick={() => onOpenDialog("image")} />
        <button
          type="button"
          disabled={sourceMode}
          title="Nhúng YouTube / Google Maps / Facebook"
          aria-label="Nhúng YouTube / Google Maps / Facebook"
          onClick={() => onOpenDialog("embed")}
          className="inline-flex h-8 items-center gap-1 border border-transparent px-2 text-[11.5px] font-bold text-brand-navy hover:border-line hover:bg-surface-editorial disabled:opacity-35"
        >
          <Video className="h-4 w-4 text-brand-primary" strokeWidth={1.9} />
          <span className="hidden sm:inline">Nhúng</span>
        </button>
        <ToolBtn
          title="Chèn bảng 3x3"
          Icon={TableIcon}
          disabled={sourceMode}
          onClick={() => editor?.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}
        />
        {inTable && (
          <ToolBtn title="Xóa bảng" Icon={Trash2} onClick={() => editor?.chain().focus().deleteTable().run()} />
        )}

        <div className="ml-auto flex items-center gap-1">
          <button
            type="button"
            onClick={onToggleSource}
            className={`inline-flex h-8 items-center gap-1 border px-2 text-[11.5px] font-bold transition-colors ${
              sourceMode
                ? "border-brand-primary bg-brand-primary text-white"
                : "border-line bg-white text-brand-navy hover:border-brand-primary"
            }`}
          >
            <Code2 className="h-3.5 w-3.5" />
            <span>{sourceMode ? "Trực quan" : "Mã HTML"}</span>
          </button>
          <ToolBtn
            title={fullscreen ? "Thu nhỏ trình soạn thảo" : "Mở rộng toàn màn hình"}
            Icon={fullscreen ? Minimize2 : Maximize2}
            active={fullscreen}
            onClick={onToggleFullscreen}
          />
        </div>
      </div>

      {inTable && editor && (
        <div className="flex flex-wrap items-center gap-1 border-b border-line bg-surface-editorial px-2.5 py-1.5">
          <span className="mr-1 text-[11px] font-bold text-brand-navy">Bảng:</span>
          <TableActionBtn label="+ Cột trái" onClick={() => editor.chain().focus().addColumnBefore().run()} />
          <TableActionBtn label="+ Cột phải" onClick={() => editor.chain().focus().addColumnAfter().run()} />
          <TableActionBtn label="Xóa cột" onClick={() => editor.chain().focus().deleteColumn().run()} />
          <TableActionBtn label="+ Hàng trên" onClick={() => editor.chain().focus().addRowBefore().run()} />
          <TableActionBtn label="+ Hàng dưới" onClick={() => editor.chain().focus().addRowAfter().run()} />
          <TableActionBtn label="Xóa hàng" onClick={() => editor.chain().focus().deleteRow().run()} />
          <TableActionBtn label="Gộp ô" onClick={() => editor.chain().focus().mergeCells().run()} />
          <TableActionBtn label="Tách ô" onClick={() => editor.chain().focus().splitCell().run()} />
          <TableActionBtn label="Hàng tiêu đề" onClick={() => editor.chain().focus().toggleHeaderRow().run()} />
          <TableActionBtn label="Xóa bảng" danger onClick={() => editor.chain().focus().deleteTable().run()} />
        </div>
      )}
    </>
  );
}
