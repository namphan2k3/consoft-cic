"use client";

import { useEffect, useState } from "react";
import { Minus, Plus } from "lucide-react";

interface AdminOrderInputProps {
  value: number;
  disabled?: boolean;
  label?: string;
  onCommit: (nextOrder: number) => void;
}

export function AdminOrderInput({
  value,
  disabled = false,
  label = "Thứ tự hiển thị",
  onCommit,
}: AdminOrderInputProps) {
  const [draft, setDraft] = useState(String(value));

  useEffect(() => {
    setDraft(String(value));
  }, [value]);

  const commit = (next: number) => {
    const safe = Math.max(0, Math.min(9999, Math.round(next)));
    setDraft(String(safe));
    if (safe !== value) onCommit(safe);
  };

  return (
    <div className="inline-flex items-center border border-line-input bg-white">
      <button
        type="button"
        disabled={disabled || value <= 0}
        aria-label="Giảm thứ tự"
        onClick={() => commit(value - 1)}
        className="flex h-8 w-7 items-center justify-center text-ink-body hover:bg-surface-soft disabled:opacity-35"
      >
        <Minus className="h-3.5 w-3.5" />
      </button>
      <input
        type="number"
        min={0}
        max={9999}
        aria-label={label}
        disabled={disabled}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={() => {
          const parsed = Number(draft);
          commit(Number.isFinite(parsed) ? parsed : value);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            const parsed = Number(draft);
            commit(Number.isFinite(parsed) ? parsed : value);
          }
        }}
        className="h-8 w-12 border-x border-line text-center text-[12.5px] font-semibold text-brand-navy focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
      />
      <button
        type="button"
        disabled={disabled}
        aria-label="Tăng thứ tự"
        onClick={() => commit(value + 1)}
        className="flex h-8 w-7 items-center justify-center text-ink-body hover:bg-surface-soft disabled:opacity-35"
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
