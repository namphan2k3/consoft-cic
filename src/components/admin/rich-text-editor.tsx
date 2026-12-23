"use client";

import { useEffect, useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import LinkExt from "@tiptap/extension-link";
import ImageExt from "@tiptap/extension-image";
import UnderlineExt from "@tiptap/extension-underline";
import TextAlignExt from "@tiptap/extension-text-align";
import TextStyleExt from "@tiptap/extension-text-style";
import ColorExt from "@tiptap/extension-color";
import TableExt from "@tiptap/extension-table";
import TableRowExt from "@tiptap/extension-table-row";
import TableHeaderExt from "@tiptap/extension-table-header";
import TableCellExt from "@tiptap/extension-table-cell";
import YoutubeExt from "@tiptap/extension-youtube";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Code2,
  Heading2,
  Heading3,
  Image as ImageIcon,
  Italic,
  Link2,
  List,
  ListOrdered,
  Quote,
  Redo2,
  Strikethrough,
  Table as TableIcon,
  Trash2,
  Underline,
  Undo2,
  Youtube,
  type LucideIcon,
} from "lucide-react";

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  minHeight?: number;
}

type InsertDialogMode = "link" | "image" | "youtube" | null;

function ToolBtn({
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

/**
 * Shared TipTap v2 Rich Text Editor for Products, Product Features, Articles & Static Pages.
 * Includes inline dialogs (no window.prompt!), tables, YouTube embeds, and HTML source toggle.
 */
export function RichTextEditor({
  value,
  onChange,
  minHeight = 260,
}: RichTextEditorProps) {
  const [sourceMode, setSourceMode] = useState(false);
  const [draftSource, setDraftSource] = useState(value);
  const [dialogMode, setDialogMode] = useState<InsertDialogMode>(null);
  const [dialogUrl, setDialogUrl] = useState("");
  const [dialogAlt, setDialogAlt] = useState("");

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3, 4] } }),
      UnderlineExt,
      TextStyleExt,
      ColorExt,
      TextAlignExt.configure({ types: ["heading", "paragraph"] }),
      LinkExt.configure({ openOnClick: false, autolink: true }),
      ImageExt.configure({ inline: false, allowBase64: false }),
      TableExt.configure({ resizable: true }),
      TableRowExt,
      TableHeaderExt,
      TableCellExt,
      YoutubeExt.configure({ width: 640, height: 360, nocookie: true }),
    ],
    content: value,
    editorProps: {
      attributes: {
        class: "cic-tiptap focus:outline-none px-4 py-3 text-[14.5px] leading-relaxed",
        style: `min-height: ${minHeight}px`,
      },
    },
    onUpdate: ({ editor: ed }) => {
      const html = ed.getHTML();
      setDraftSource(html);
      onChange(html);
    },
  });

  useEffect(() => {
    if (!editor || sourceMode) return;
    if (value !== editor.getHTML()) {
      editor.commands.setContent(value || "", false);
      setDraftSource(value || "");
    }
  }, [value, editor, sourceMode]);

  const toggleSourceMode = () => {
    if (!editor) return;
    if (sourceMode) {
      editor.commands.setContent(draftSource || "", false);
      onChange(draftSource);
      setSourceMode(false);
    } else {
      setDraftSource(editor.getHTML());
      setSourceMode(true);
    }
  };

  const openInsertDialog = (mode: InsertDialogMode) => {
    setDialogUrl(mode === "link" ? editor?.getAttributes("link").href ?? "" : "");
    setDialogAlt("");
    setDialogMode(mode);
  };

  const applyInsertDialog = () => {
    if (!editor || !dialogMode) return;
    const url = dialogUrl.trim();
    if (!url) {
      if (dialogMode === "link") editor.chain().focus().unsetLink().run();
      setDialogMode(null);
      return;
    }
    if (dialogMode === "link") {
      editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
    } else if (dialogMode === "image") {
      editor.chain().focus().setImage({ src: url, alt: dialogAlt.trim() }).run();
    } else if (dialogMode === "youtube") {
      editor.chain().focus().setYoutubeVideo({ src: url }).run();
    }
    setDialogMode(null);
    setDialogUrl("");
    setDialogAlt("");
  };

  return (
    <div className="border border-line-input bg-white focus-within:border-brand-primary">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-0.5 border-b border-line bg-surface-soft px-2 py-1.5">
        <ToolBtn title="Hoàn tác" Icon={Undo2} disabled={!editor?.can().undo() || sourceMode} onClick={() => editor?.chain().focus().undo().run()} />
        <ToolBtn title="Làm lại" Icon={Redo2} disabled={!editor?.can().redo() || sourceMode} onClick={() => editor?.chain().focus().redo().run()} />
        <span className="mx-1 h-5 w-px bg-line" />
        <ToolBtn title="Tiêu đề H2" Icon={Heading2} disabled={sourceMode} active={editor?.isActive("heading", { level: 2 })} onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()} />
        <ToolBtn title="Tiêu đề H3" Icon={Heading3} disabled={sourceMode} active={editor?.isActive("heading", { level: 3 })} onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()} />
        <span className="mx-1 h-5 w-px bg-line" />
        <ToolBtn title="In đậm" Icon={Bold} disabled={sourceMode} active={editor?.isActive("bold")} onClick={() => editor?.chain().focus().toggleBold().run()} />
        <ToolBtn title="In nghiêng" Icon={Italic} disabled={sourceMode} active={editor?.isActive("italic")} onClick={() => editor?.chain().focus().toggleItalic().run()} />
        <ToolBtn title="Gạch chân" Icon={Underline} disabled={sourceMode} active={editor?.isActive("underline")} onClick={() => editor?.chain().focus().toggleUnderline().run()} />
        <ToolBtn title="Gạch ngang" Icon={Strikethrough} disabled={sourceMode} active={editor?.isActive("strike")} onClick={() => editor?.chain().focus().toggleStrike().run()} />
        <input
          type="color"
          aria-label="Màu chữ"
          title="Màu chữ"
          disabled={sourceMode}
          onChange={(e) => editor?.chain().focus().setColor(e.target.value).run()}
          className="mx-1 h-6 w-6 cursor-pointer border border-line bg-white p-0.5 disabled:opacity-40"
        />
        <span className="mx-1 h-5 w-px bg-line" />
        <ToolBtn title="Căn trái" Icon={AlignLeft} disabled={sourceMode} active={editor?.isActive({ textAlign: "left" })} onClick={() => editor?.chain().focus().setTextAlign("left").run()} />
        <ToolBtn title="Căn giữa" Icon={AlignCenter} disabled={sourceMode} active={editor?.isActive({ textAlign: "center" })} onClick={() => editor?.chain().focus().setTextAlign("center").run()} />
        <ToolBtn title="Căn phải" Icon={AlignRight} disabled={sourceMode} active={editor?.isActive({ textAlign: "right" })} onClick={() => editor?.chain().focus().setTextAlign("right").run()} />
        <span className="mx-1 h-5 w-px bg-line" />
        <ToolBtn title="Danh sách chấm" Icon={List} disabled={sourceMode} active={editor?.isActive("bulletList")} onClick={() => editor?.chain().focus().toggleBulletList().run()} />
        <ToolBtn title="Danh sách số" Icon={ListOrdered} disabled={sourceMode} active={editor?.isActive("orderedList")} onClick={() => editor?.chain().focus().toggleOrderedList().run()} />
        <ToolBtn title="Trích dẫn" Icon={Quote} disabled={sourceMode} active={editor?.isActive("blockquote")} onClick={() => editor?.chain().focus().toggleBlockquote().run()} />
        <span className="mx-1 h-5 w-px bg-line" />
        <ToolBtn title="Chèn liên kết" Icon={Link2} disabled={sourceMode} active={editor?.isActive("link")} onClick={() => openInsertDialog("link")} />
        <ToolBtn title="Chèn ảnh (URL)" Icon={ImageIcon} disabled={sourceMode} onClick={() => openInsertDialog("image")} />
        <ToolBtn title="Nhúng video YouTube" Icon={Youtube} disabled={sourceMode} onClick={() => openInsertDialog("youtube")} />
        <ToolBtn
          title="Chèn bảng 3x3"
          Icon={TableIcon}
          disabled={sourceMode}
          onClick={() =>
            editor?.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
          }
        />
        {editor?.isActive("table") && !sourceMode && (
          <ToolBtn
            title="Xóa bảng"
            Icon={Trash2}
            onClick={() => editor?.chain().focus().deleteTable().run()}
          />
        )}
        <span className="ml-auto flex items-center gap-1">
          <button
            type="button"
            onClick={toggleSourceMode}
            className={`inline-flex h-8 items-center gap-1 border px-2 text-[11.5px] font-bold transition-colors ${
              sourceMode
                ? "border-brand-primary bg-brand-primary text-white"
                : "border-line bg-white text-brand-navy hover:border-brand-primary"
            }`}
          >
            <Code2 className="h-3.5 w-3.5" />
            <span>{sourceMode ? "Trực quan" : "HTML"}</span>
          </button>
        </span>
      </div>

      {/* Inline Insert Dialog (no window.prompt) */}
      {dialogMode && (
        <div className="flex flex-wrap items-center gap-2 border-b border-line bg-brand-primary-light px-3 py-2">
          <input
            type="url"
            value={dialogUrl}
            onChange={(e) => setDialogUrl(e.target.value)}
            placeholder={
              dialogMode === "youtube"
                ? "Dán link YouTube (https://youtube.com/watch?v=...)"
                : dialogMode === "image"
                  ? "Dán đường dẫn ảnh (/uploads/... hoặc https://...)"
                  : "Dán URL liên kết (https://...)"
            }
            className="h-8 min-w-[220px] flex-1 border border-line-input bg-white px-2.5 text-[13px] focus:border-brand-primary focus:outline-none"
          />
          {dialogMode === "image" && (
            <input
              type="text"
              value={dialogAlt}
              onChange={(e) => setDialogAlt(e.target.value)}
              placeholder="Chú thích ảnh (alt)"
              className="h-8 w-44 border border-line-input bg-white px-2.5 text-[13px] focus:border-brand-primary focus:outline-none"
            />
          )}
          <button
            type="button"
            onClick={applyInsertDialog}
            className="h-8 bg-brand-primary px-3 text-[12.5px] font-bold text-white hover:bg-brand-primary-hover"
          >
            Áp dụng
          </button>
          <button
            type="button"
            onClick={() => setDialogMode(null)}
            className="h-8 border border-line-input bg-white px-3 text-[12.5px] font-semibold text-brand-navy hover:bg-surface-soft"
          >
            Hủy
          </button>
        </div>
      )}

      {/* Editor Surface */}
      {sourceMode ? (
        <textarea
          value={draftSource}
          onChange={(e) => {
            setDraftSource(e.target.value);
            onChange(e.target.value);
          }}
          style={{ minHeight }}
          className="w-full resize-y bg-brand-navy p-4 font-mono text-[12.5px] text-white/90 focus:outline-none"
          spellCheck={false}
        />
      ) : (
        <EditorContent editor={editor} />
      )}

      <div className="border-t border-line bg-surface-soft px-3 py-1.5 text-[11px] text-ink-muted">
        Nội dung tự động được làm sạch để đảm bảo an toàn khi hiển thị trên website.
      </div>
    </div>
  );
}
