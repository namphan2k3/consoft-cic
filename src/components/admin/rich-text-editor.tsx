"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Extension, useEditor, EditorContent } from "@tiptap/react";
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
  extractYouTubeVideoId,
  isSafeImageUrl,
  isSafeLinkUrl,
} from "@/lib/sanitize-html";
import { transformPastedRichHtml } from "@/lib/rich-text-paste";
import {
  RichTextInsertDialog,
  RichTextToolbar,
  type InsertDialogMode,
} from "./rich-text-toolbar";
import { AdminMediaLibraryModal } from "./admin-media-library-modal";

/** Preserves anchor `id` attributes on pasted headings so TOC links (`#sec-1`) keep working. */
const HeadingAnchorId = Extension.create({
  name: "headingAnchorId",
  addGlobalAttributes() {
    return [
      {
        types: ["heading"],
        attributes: {
          id: {
            default: null,
            parseHTML: (el) => el.getAttribute("id") || null,
            renderHTML: (attrs) => (attrs.id ? { id: String(attrs.id) } : {}),
          },
        },
      },
    ];
  },
});

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  minHeight?: number;
  editorId?: string;
  label?: string;
}

function normalizeEditorHtml(html: string): string {
  const trimmed = html.trim();
  if (!trimmed || trimmed === "<p></p>" || trimmed === "<p><br></p>") return "";
  return trimmed;
}

function countWordsAndChars(html: string): { words: number; chars: number } {
  const text = html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!text) return { words: 0, chars: 0 };
  return { words: text.split(" ").length, chars: text.length };
}

/**
 * Shared TipTap v2 Rich Text Editor supporting multiple independent instances,
 * VI/EN tab syncing (including HTML Source mode), contextual table controls,
 * validated inline dialogs, fullscreen editing, and word/character count.
 */
export function RichTextEditor({
  value,
  onChange,
  minHeight = 240,
  editorId,
  label,
}: RichTextEditorProps) {
  const [sourceMode, setSourceMode] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [draftSource, setDraftSource] = useState(value);
  const [dialogMode, setDialogMode] = useState<InsertDialogMode>(null);
  const [dialogUrl, setDialogUrl] = useState("");
  const [dialogAlt, setDialogAlt] = useState("");
  const [dialogError, setDialogError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const lastEmittedRef = useRef<string>(value);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3, 4] } }),
      HeadingAnchorId,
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
      transformPastedHTML: transformPastedRichHtml,
      attributes: {
        class: "cic-tiptap focus:outline-none px-4 py-3 text-[14.5px] leading-relaxed",
        style: `min-height: ${minHeight}px`,
        ...(editorId ? { "data-editor-name": editorId } : {}),
        ...(label ? { "aria-label": label } : {}),
      },
    },
    onUpdate: ({ editor: ed }) => {
      const normalized = normalizeEditorHtml(ed.getHTML());
      lastEmittedRef.current = normalized;
      setDraftSource(normalized);
      onChange(normalized);
    },
  });

  // Always sync external value changes (e.g., switching VI <-> EN or opening a new record),
  // even while the user is in HTML source mode.
  useEffect(() => {
    const incoming = value || "";
    if (incoming === lastEmittedRef.current) return;
    lastEmittedRef.current = incoming;
    setDraftSource(incoming);
    if (editor && normalizeEditorHtml(editor.getHTML()) !== normalizeEditorHtml(incoming)) {
      editor.commands.setContent(incoming, false);
    }
  }, [value, editor]);

  // Allow Escape to exit fullscreen mode
  useEffect(() => {
    if (!fullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setFullscreen(false);
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [fullscreen]);

  const toggleSourceMode = () => {
    if (!editor) return;
    if (sourceMode) {
      const cleaned = normalizeEditorHtml(draftSource);
      lastEmittedRef.current = cleaned;
      editor.commands.setContent(cleaned, false);
      onChange(cleaned);
      setSourceMode(false);
    } else {
      const currentHtml = normalizeEditorHtml(editor.getHTML());
      setDraftSource(currentHtml);
      setSourceMode(true);
    }
  };

  const openInsertDialog = (mode: InsertDialogMode) => {
    setDialogError("");
    setDialogUrl(mode === "link" ? editor?.getAttributes("link").href ?? "" : "");
    setDialogAlt("");
    setDialogMode(mode);
  };

  const handleUploadImage = async (file: File) => {
    setUploading(true);
    setDialogError("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "editor");
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const json = (await res.json()) as { ok?: boolean; url?: string; error?: string };
      if (!res.ok || !json.ok || !json.url) {
        setDialogError(json.error ?? "Không thể tải ảnh lên.");
        return;
      }
      setDialogUrl(json.url);
    } catch {
      setDialogError("Không thể tải ảnh lên. Vui lòng thử lại.");
    } finally {
      setUploading(false);
    }
  };

  const applyInsertDialog = () => {
    if (!editor || !dialogMode) return;
    const url = dialogUrl.trim();
    if (!url) {
      setDialogError("Vui lòng nhập đường dẫn.");
      return;
    }

    if (dialogMode === "link") {
      if (!isSafeLinkUrl(url)) {
        setDialogError("Đường dẫn không hợp lệ hoặc không an toàn.");
        return;
      }
      editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
    } else if (dialogMode === "image") {
      if (!isSafeImageUrl(url)) {
        setDialogError("Đường dẫn ảnh phải bắt đầu bằng / hoặc https://");
        return;
      }
      editor.chain().focus().setImage({ src: url, alt: dialogAlt.trim() }).run();
    } else if (dialogMode === "youtube") {
      if (!extractYouTubeVideoId(url)) {
        setDialogError("Vui lòng dán đúng đường dẫn video YouTube (youtube.com hoặc youtu.be).");
        return;
      }
      editor.chain().focus().setYoutubeVideo({ src: url }).run();
    }

    setDialogMode(null);
    setDialogUrl("");
    setDialogAlt("");
    setDialogError("");
  };

  const stats = useMemo(
    () => countWordsAndChars(sourceMode ? draftSource : value),
    [sourceMode, draftSource, value],
  );

  const containerCls = fullscreen
    ? "fixed inset-3 z-[125] flex flex-col border-2 border-brand-primary bg-white shadow-card"
    : "border border-line-input bg-white focus-within:border-brand-primary";

  return (
    <div className={containerCls} data-rich-editor={editorId ?? "default"}>
      <RichTextToolbar
        editor={editor}
        sourceMode={sourceMode}
        fullscreen={fullscreen}
        onToggleSource={toggleSourceMode}
        onToggleFullscreen={() => setFullscreen((v) => !v)}
        onOpenDialog={openInsertDialog}
      />

      <RichTextInsertDialog
        mode={dialogMode}
        url={dialogUrl}
        alt={dialogAlt}
        error={dialogError}
        uploading={uploading}
        onUrlChange={(v) => {
          setDialogUrl(v);
          if (dialogError) setDialogError("");
        }}
        onAltChange={setDialogAlt}
        onUploadImage={(file) => void handleUploadImage(file)}
        onOpenLibrary={() => setLibraryOpen(true)}
        onApply={applyInsertDialog}
        onRemoveLink={
          editor?.isActive("link")
            ? () => {
                editor.chain().focus().unsetLink().run();
                setDialogMode(null);
                setDialogUrl("");
                setDialogError("");
              }
            : undefined
        }
        onCancel={() => {
          setDialogMode(null);
          setDialogError("");
        }}
      />

      <div className={fullscreen ? "flex-1 overflow-y-auto" : "max-h-[520px] overflow-y-auto"}>
        {sourceMode ? (
          <textarea
            value={draftSource}
            aria-label={label ? `${label} (Mã HTML)` : "Mã HTML"}
            onChange={(e) => {
              const next = e.target.value;
              setDraftSource(next);
              lastEmittedRef.current = next;
              onChange(next);
            }}
            style={{ minHeight: fullscreen ? "100%" : minHeight }}
            className="h-full w-full resize-y bg-brand-navy p-4 font-mono text-[12.5px] text-white/90 focus:outline-none"
            spellCheck={false}
          />
        ) : (
          <EditorContent editor={editor} />
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-surface-soft px-3 py-1.5 text-[11px] text-ink-muted">
        <span>Nội dung tự động được làm sạch để đảm bảo an toàn khi hiển thị trên website.</span>
        <span>
          {stats.words} từ · {stats.chars} ký tự
        </span>
      </div>

      <AdminMediaLibraryModal
        open={libraryOpen}
        folder="editor"
        onClose={() => setLibraryOpen(false)}
        onSelect={(url) => {
          setDialogUrl(url);
          setDialogError("");
        }}
      />
    </div>
  );
}
