"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Lock, User, ArrowRight } from "lucide-react";

export function AdminLoginForm() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error ?? "Đăng nhập thất bại.");
        setBusy(false);
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Không thể kết nối máy chủ. Vui lòng thử lại.");
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div
          role="alert"
          className="border border-l-4 border-red-200 border-l-red-600 bg-red-50 px-3.5 py-2.5 text-[13px] font-medium text-red-700"
        >
          {error}
        </div>
      )}

      <div>
        <label htmlFor="admin-identifier" className="mb-1.5 block text-[13px] font-bold text-brand-navy">
          Email hoặc tên đăng nhập
        </label>
        <div className="relative">
          <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
          <input
            id="admin-identifier"
            type="text"
            required
            autoComplete="username"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="Tên đăng nhập hoặc email quản trị"
            className="h-11 w-full border border-line-input bg-white pl-10 pr-3 text-[14px] text-ink-primary placeholder:text-ink-subtle focus:border-brand-primary focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label htmlFor="admin-password" className="mb-1.5 block text-[13px] font-bold text-brand-navy">
          Mật khẩu
        </label>
        <div className="relative">
          <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
          <input
            id="admin-password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="h-11 w-full border border-line-input bg-white pl-10 pr-3 text-[14px] text-ink-primary placeholder:text-ink-subtle focus:border-brand-primary focus:outline-none"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={busy}
        className="btn-cic w-full gap-2 disabled:opacity-60"
      >
        <span>{busy ? "Đang xác thực..." : "Đăng nhập hệ thống"}</span>
        <ArrowRight className="h-4 w-4" />
      </button>
    </form>
  );
}
