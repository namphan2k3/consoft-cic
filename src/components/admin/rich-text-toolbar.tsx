"use client";

import type { Editor } from "@tiptap/react";
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Code2,
  FolderOpen,
  Heading2,
  Heading3,
  Heading4,
  Image as ImageIcon,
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
  Table as TableIcon,
  Trash2,
  Underline,
  Undo2,
  Unlink,
  Upload,
  Youtube,
  type LucideIcon,
} from "lucide-react";

export type InsertDialogMode = "link" | "image" | "youtube" | null;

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
  onOpenDialog: (mode: InsertDialogMode) => void;
}

export function RichTextToolbar({
  editor,
  sourceMode,
  fullscreen,
  onToggleSource,
  onToggleFullscreen,
  onOpenDialog,
}: RichTextToolbarProps) {
  const inTable = Boolean(editor?.isActive("table")) && !sourceMode;

  return (
    <>
      <div className="flex flex-wrap items-center gap-0.5 border-b border-line bg-surface-soft px-2 py-1.5">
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
        <input
          type="color"
          aria-label="Màu chữ"
          title="Chọn màu chữ"
          disabled={sourceMode}
          onChange={(e) => editor?.chain().focus().setColor(e.target.value).run()}
          className="mx-0.5 h-6 w-6 cursor-pointer border border-line bg-white p-0.5 disabled:opacity-40"
        />
        <ToolBtn title="Xóa định dạng" Icon={RemoveFormatting} disabled={sourceMode} onClick={() => editor?.chain().focus().unsetColor().unsetAllMarks().clearNodes().run()} />
        <span className="mx-1 h-5 w-px bg-line" />
        <ToolBtn title="Căn trái" Icon={AlignLeft} disabled={sourceMode} active={editor?.isActive({ textAlign: "left" })} onClick={() => editor?.chain().focus().setTextAlign("left").run()} />
        <ToolBtn title="Căn giữa" Icon={AlignCenter} disabled={sourceMode} active={editor?.isActive({ textAlign: "center" })} onClick={() => editor?.chain().focus().setTextAlign("center").run()} />
        <ToolBtn title="Căn phải" Icon={AlignRight} disabled={sourceMode} active={editor?.isActive({ textAlign: "right" })} onClick={() => editor?.chain().focus().setTextAlign("right").run()} />
        <ToolBtn title="Căn đều" Icon={AlignJustify} disabled={sourceMode} active={editor?.isActive({ textAlign: "justify" })} onClick={() => editor?.chain().focus().setTextAlign("justify").run()} />
        <span className="mx-1 h-5 w-px bg-line" />
        <ToolBtn title="Danh sách chấm" Icon={List} disabled={sourceMode} active={editor?.isActive("bulletList")} onClick={() => editor?.chain().focus().toggleBulletList().run()} />
        <ToolBtn title="Danh sách số" Icon={ListOrdered} disabled={sourceMode} active={editor?.isActive("orderedList")} onClick={() => editor?.chain().focus().toggleOrderedList().run()} />
        <ToolBtn title="Trích dẫn" Icon={Quote} disabled={sourceMode} active={editor?.isActive("blockquote")} onClick={() => editor?.chain().focus().toggleBlockquote().run()} />
        <ToolBtn title="Đường kẻ ngang" Icon={Minus} disabled={sourceMode} onClick={() => editor?.chain().focus().setHorizontalRule().run()} />
        <span className="mx-1 h-5 w-px bg-line" />
        <ToolBtn title="Chèn liên kết" Icon={Link2} disabled={sourceMode} active={editor?.isActive("link")} onClick={() => onOpenDialog("link")} />
        {editor?.isActive("link") && !sourceMode && (
          <ToolBtn title="Gỡ liên kết" Icon={Unlink} onClick={() => editor.chain().focus().unsetLink().run()} />
        )}
        <ToolBtn title="Chèn ảnh" Icon={ImageIcon} disabled={sourceMode} onClick={() => onOpenDialog("image")} />
        <ToolBtn title="Chèn video YouTube" Icon={Youtube} disabled={sourceMode} onClick={() => onOpenDialog("youtube")} />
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

interface RichTextInsertDialogProps {
  mode: InsertDialogMode;
  url: string;
  alt: string;
  error: string;
  uploading: boolean;
  onUrlChange: (v: string) => void;
  onAltChange: (v: string) => void;
  onUploadImage: (file: File) => void;
  onOpenLibrary?: () => void;
  onApply: () => void;
  onRemoveLink?: () => void;
  onCancel: () => void;
}

export function RichTextInsertDialog({
  mode,
  url,
  alt,
  error,
  uploading,
  onUrlChange,
  onAltChange,
  onUploadImage,
  onOpenLibrary,
  onApply,
  onRemoveLink,
  onCancel,
}: RichTextInsertDialogProps) {
  if (!mode) return null;
  const placeholder =
    mode === "youtube"
      ? "Dán link YouTube (https://www.youtube.com/watch?v=...)"
      : mode === "image"
        ? "Dán đường dẫn ảnh (/uploads/... hoặc https://...)"
        : "Dán đường dẫn liên kết (https://..., mailto:..., /...)";

  return (
    <div className="space-y-1.5 border-b border-line bg-brand-primary-light px-3 py-2">
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="text"
          value={url}
          onChange={(e) => onUrlChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              onApply();
            }
            if (e.key === "Escape") {
              e.preventDefault();
              onCancel();
            }
          }}
          placeholder={placeholder}
          aria-label={placeholder}
          className="h-8 min-w-[220px] flex-1 border border-line-input bg-white px-2.5 text-[13px] focus:border-brand-primary focus:outline-none"
        />
        {mode === "image" && (
          <>
            <input
              type="text"
              value={alt}
              onChange={(e) => onAltChange(e.target.value)}
              placeholder="Chú thích ảnh"
              aria-label="Chú thích ảnh"
              className="h-8 w-44 border border-line-input bg-white px-2.5 text-[13px] focus:border-brand-primary focus:outline-none"
            />
            <label className="inline-flex h-8 cursor-pointer items-center gap-1 border border-line-input bg-white px-2.5 text-[12px] font-semibold text-brand-navy hover:border-brand-primary">
              <Upload className="h-3.5 w-3.5" />
              <span>{uploading ? "Đang tải..." : "Tải lên"}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                disabled={uploading}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) onUploadImage(file);
                  e.target.value = "";
                }}
              />
            </label>
            {onOpenLibrary && (
              <button
                type="button"
                onClick={onOpenLibrary}
                className="inline-flex h-8 items-center gap-1 border border-line-input bg-white px-2.5 text-[12px] font-semibold text-brand-navy hover:border-brand-primary"
              >
                <FolderOpen className="h-3.5 w-3.5" />
                <span>Thư viện</span>
              </button>
            )}
          </>
        )}
        <button
          type="button"
          onClick={onApply}
          className="h-8 bg-brand-primary px-3 text-[12.5px] font-bold text-white hover:bg-brand-primary-hover"
        >
          Áp dụng
        </button>
        {mode === "link" && onRemoveLink && (
          <button
            type="button"
            onClick={onRemoveLink}
            className="h-8 border border-red-200 bg-white px-2.5 text-[12.5px] font-semibold text-red-600 hover:bg-red-50"
          >
            Gỡ liên kết
          </button>
        )}
        <button
          type="button"
          onClick={onCancel}
          className="h-8 border border-line-input bg-white px-3 text-[12.5px] font-semibold text-brand-navy hover:bg-surface-soft"
        >
          Hủy
        </button>
      </div>
      {error && (
        <p role="alert" className="text-[12px] font-semibold text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
