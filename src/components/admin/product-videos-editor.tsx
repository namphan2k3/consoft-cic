"use client";

import { useEffect, useRef, useState } from "react";
import { Plus, Trash2, Youtube } from "lucide-react";
import {
  buildYouTubeEmbedHtml,
  extractYouTubeEmbedIds,
  extractYouTubeVideoId,
} from "@/lib/sanitize-html";

interface ProductVideosEditorProps {
  value: string;
  onChange: (html: string) => void;
}

function idsToUrls(html: string): string[] {
  return extractYouTubeEmbedIds(html).map((id) => `https://www.youtube.com/watch?v=${id}`);
}

export function ProductVideosEditor({ value, onChange }: ProductVideosEditorProps) {
  const [rows, setRows] = useState<string[]>(() => idsToUrls(value));
  const lastEmittedRef = useRef<string>(value);

  useEffect(() => {
    if (value === lastEmittedRef.current) return;
    lastEmittedRef.current = value;
    setRows(idsToUrls(value));
  }, [value]);

  const commitRows = (nextRows: string[]) => {
    setRows(nextRows);
    const validIds = nextRows
      .map((u) => extractYouTubeVideoId(u))
      .filter((id): id is string => Boolean(id));
    const html = buildYouTubeEmbedHtml(validIds);
    lastEmittedRef.current = html;
    onChange(html);
  };

  const validPreviewIds = Array.from(
    new Set(
      rows
        .map((u) => extractYouTubeVideoId(u))
        .filter((id): id is string => Boolean(id)),
    ),
  );

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="inline-flex items-center gap-1.5 text-[12.5px] font-bold text-brand-navy">
          <Youtube className="h-4 w-4 text-brand-primary" />
          <span>Video giới thiệu (Watch &amp; Learn)</span>
        </label>
        <button
          type="button"
          onClick={() => setRows((prev) => [...prev, ""])}
          className="inline-flex h-8 items-center gap-1 border border-line-input bg-white px-2.5 text-[12px] font-semibold text-brand-navy hover:border-brand-primary hover:text-brand-primary"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Thêm link video</span>
        </button>
      </div>

      {rows.length === 0 ? (
        <p className="border border-dashed border-line bg-surface-soft px-4 py-5 text-center text-[13px] text-ink-muted">
          Chưa có video nào. Bấm &ldquo;Thêm link video&rdquo; để gắn một hoặc nhiều video YouTube hướng dẫn sử dụng.
        </p>
      ) : (
        <div className="space-y-2.5">
          {rows.map((url, idx) => {
            const trimmed = url.trim();
            const isInvalid = Boolean(trimmed) && !extractYouTubeVideoId(trimmed);
            return (
              <div key={idx} className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="w-6 shrink-0 text-center text-[12px] font-bold text-ink-muted">
                    {idx + 1}.
                  </span>
                  <input
                    type="text"
                    value={url}
                    onChange={(e) => {
                      const next = rows.map((r, i) => (i === idx ? e.target.value : r));
                      commitRows(next);
                    }}
                    placeholder="https://www.youtube.com/watch?v=... hoặc https://youtu.be/..."
                    aria-label={`Link video YouTube ${idx + 1}`}
                    className={`h-9 min-w-0 flex-1 border bg-white px-3 text-[13px] focus:outline-none ${
                      isInvalid
                        ? "border-red-400 focus:border-red-600"
                        : "border-line-input focus:border-brand-primary"
                    }`}
                  />
                  <button
                    type="button"
                    title="Xóa video"
                    aria-label={`Xóa video ${idx + 1}`}
                    onClick={() => commitRows(rows.filter((_, i) => i !== idx))}
                    className="flex h-9 w-9 shrink-0 items-center justify-center border border-line bg-white text-red-600 hover:border-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                {isInvalid && (
                  <p role="alert" className="pl-8 text-[12px] font-semibold text-red-600">
                    Đường dẫn YouTube không hợp lệ (hỗ trợ youtube.com hoặc youtu.be).
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {validPreviewIds.length > 0 && (
        <div
          className={
            validPreviewIds.length > 1
              ? "grid gap-4 border border-line bg-surface-soft p-3 sm:grid-cols-2"
              : "mx-auto max-w-2xl border border-line bg-surface-soft p-3"
          }
        >
          {validPreviewIds.map((vid, idx) => (
            <div key={vid} className="aspect-video w-full overflow-hidden border border-line bg-black">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${vid}`}
                title={`Xem trước video ${idx + 1}`}
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
