"use client";

import { useEffect } from "react";
import { AlertTriangle, CheckCircle2, ShieldAlert, X } from "lucide-react";

export type ConfirmVariant = "success" | "danger" | "warning";

type AdminConfirmModalProps = {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: ConfirmVariant;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

const VARIANT_STYLES: Record<
  ConfirmVariant,
  {
    iconWrap: string;
    button: string;
    Icon: typeof CheckCircle2;
  }
> = {
  success: {
    iconWrap: "bg-emerald-50 text-emerald-600 border-emerald-200",
    button: "bg-emerald-600 hover:bg-emerald-700 text-white",
    Icon: CheckCircle2,
  },
  danger: {
    iconWrap: "bg-red-50 text-red-600 border-red-200",
    button: "bg-red-600 hover:bg-red-700 text-white",
    Icon: AlertTriangle,
  },
  warning: {
    iconWrap: "bg-[#FE6E3C]/12 text-[#FE6E3C] border-[#FE6E3C]/25",
    button: "bg-[#FE6E3C] hover:bg-[#e85d2d] text-white",
    Icon: ShieldAlert,
  },
};

export default function AdminConfirmModal({
  open,
  title,
  description,
  confirmLabel = "Confirmar",
  cancelLabel = "Cancelar",
  variant = "warning",
  loading = false,
  onConfirm,
  onCancel,
}: AdminConfirmModalProps) {
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !loading) {
        onCancel();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, loading, onCancel]);

  if (!open) return null;

  const { iconWrap, button, Icon } = VARIANT_STYLES[variant];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-confirm-title"
      className="fixed inset-0 z-[160] flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs"
      onClick={() => {
        if (!loading) onCancel();
      }}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-6 shadow-[0_24px_64px_rgba(0,0,0,0.2)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3.5 min-w-0">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${iconWrap}`}
            >
              <Icon className="h-5 w-5" />
            </div>

            <div className="min-w-0">
              <h2
                id="admin-confirm-title"
                className="text-[16px] font-extrabold text-[#151415] leading-snug"
              >
                {title}
              </h2>
              <p className="mt-1.5 text-[13.5px] text-neutral-600 leading-relaxed">{description}</p>
            </div>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            aria-label="Cerrar"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-700 disabled:opacity-40 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="h-9 px-4 rounded-xl border border-neutral-200 bg-white text-[13px] font-semibold text-neutral-700 transition hover:bg-neutral-50 disabled:opacity-45 cursor-pointer"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className={`h-9 px-4 rounded-xl text-[13px] font-semibold transition disabled:opacity-55 cursor-pointer shadow-xs ${button}`}
          >
            {loading ? "Procesando..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
