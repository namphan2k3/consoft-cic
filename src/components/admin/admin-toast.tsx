"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

type ToastVariant = "success" | "error" | "info";

interface ToastItem {
  id: number;
  variant: ToastVariant;
  message: string;
}

interface AdminToastContextValue {
  showToast: (message: string, variant?: ToastVariant) => void;
}

const AdminToastContext = createContext<AdminToastContextValue>({
  showToast: () => {},
});

export function useAdminToast() {
  return useContext(AdminToastContext);
}

let nextToastId = 1;

export function AdminToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, variant: ToastVariant = "success") => {
      const id = nextToastId++;
      setToasts((prev) => [...prev.slice(-3), { id, variant, message }]);
      setTimeout(() => dismiss(id), 3800);
    },
    [dismiss],
  );

  return (
    <AdminToastContext.Provider value={{ showToast }}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-5 right-5 z-[120] flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0"
      >
        {toasts.map((toast) => {
          const Icon =
            toast.variant === "success"
              ? CheckCircle2
              : toast.variant === "error"
                ? AlertCircle
                : Info;
          const borderCls =
            toast.variant === "success"
              ? "border-l-emerald-600"
              : toast.variant === "error"
                ? "border-l-red-600"
                : "border-l-brand-primary";
          const iconCls =
            toast.variant === "success"
              ? "text-emerald-600"
              : toast.variant === "error"
                ? "text-red-600"
                : "text-brand-primary";
          return (
            <div
              key={toast.id}
              role="status"
              className={`pointer-events-auto animate-fade-in flex items-start gap-2.5 border border-l-4 border-line bg-white px-4 py-3 text-[13.5px] text-ink-primary shadow-card ${borderCls}`}
            >
              <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${iconCls}`} />
              <span className="flex-1 leading-snug">{toast.message}</span>
              <button
                type="button"
                onClick={() => dismiss(toast.id)}
                aria-label="Đóng thông báo"
                className="text-ink-subtle hover:text-ink-primary"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
    </AdminToastContext.Provider>
  );
}
