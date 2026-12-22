"use client";

import React, { createContext, useCallback, useContext, useState } from "react";
import { CheckCircle2, AlertTriangle, Info, X } from "lucide-react";

type ToastKind = "success" | "error" | "info";

interface ToastItem {
  id: number;
  kind: ToastKind;
  message: string;
}

interface ConfirmOptions {
  title: string;
  description: string;
  confirmText?: string;
  danger?: boolean;
}

interface ToastContextValue {
  toast: (message: string, kind?: ToastKind) => void;
  confirm: (opts: ConfirmOptions) => Promise<boolean>;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const [dialog, setDialog] = useState<(ConfirmOptions & { resolve: (ok: boolean) => void }) | null>(null);

  const toast = useCallback((message: string, kind: ToastKind = "success") => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setItems((prev) => [...prev, { id, kind, message }]);
    setTimeout(() => {
      setItems((prev) => prev.filter((item) => item.id !== id));
    }, 3600);
  }, []);

  const confirm = useCallback((opts: ConfirmOptions) => {
    return new Promise<boolean>((resolve) => {
      setDialog({ ...opts, resolve });
    });
  }, []);

  const closeDialog = (ok: boolean) => {
    dialog?.resolve(ok);
    setDialog(null);
  };

  return (
    <ToastContext.Provider value={{ toast, confirm }}>
      {children}

      {/* Toast Stack */}
      <div className="fixed bottom-4 right-4 z-[90] flex flex-col gap-2 max-w-sm w-[calc(100%-2rem)] pointer-events-none no-print">
        {items.map((item) => (
          <div
            key={item.id}
            role="status"
            className="pointer-events-auto surface px-3.5 py-3 shadow-2xl flex items-center gap-2.5 text-xs font-medium"
          >
            {item.kind === "success" && <CheckCircle2 className="h-4 w-4 text-accent shrink-0" />}
            {item.kind === "error" && <AlertTriangle className="h-4 w-4 shrink-0" style={{ color: "var(--danger)" }} />}
            {item.kind === "info" && <Info className="h-4 w-4 text-muted shrink-0" />}
            <span className="flex-1">{item.message}</span>
            <button
              type="button"
              onClick={() => setItems((prev) => prev.filter((i) => i.id !== item.id))}
              className="text-muted hover:text-[var(--fg)]"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>

      {/* Confirm Dialog */}
      {dialog && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm no-print"
          role="dialog"
          aria-modal="true"
        >
          <div className="surface w-full max-w-md p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-semibold">{dialog.title}</h3>
            <p className="text-sm text-muted leading-relaxed">{dialog.description}</p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button type="button" onClick={() => closeDialog(false)} className="px-3.5 py-2 text-xs font-mono btn-ghost">
                Cancel
              </button>
              <button
                type="button"
                onClick={() => closeDialog(true)}
                className="px-3.5 py-2 text-xs font-mono font-semibold rounded-md"
                style={{
                  backgroundColor: dialog.danger ? "var(--danger)" : "var(--accent)",
                  color: dialog.danger ? "#ffffff" : "var(--accent-fg)",
                }}
              >
                {dialog.confirmText || "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside ToastProvider");
  return ctx;
}
