"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, CheckCircle2, X } from "lucide-react";

type AdminToastProps = {
  message: string | null;
  variant?: "success" | "error";
  onClose: () => void;
  durationMs?: number;
};

export default function AdminToast({
  message,
  variant = "success",
  onClose,
  durationMs = 4000,
}: AdminToastProps) {
  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(onClose, durationMs);
    return () => window.clearTimeout(timer);
  }, [message, durationMs, onClose]);

  const isSuccess = variant === "success";

  return (
    <AnimatePresence>
      {message && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: -12, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.97 }}
          transition={{ duration: 0.18, ease: "easeOut" }}
          className="fixed top-[76px] right-4 sm:right-6 z-[170] w-[calc(100vw-32px)] max-w-sm rounded-2xl border border-neutral-200/90 bg-white px-4 py-3.5 shadow-[0_18px_48px_rgba(0,0,0,0.14)] flex items-start gap-3"
        >
          <div
            className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
              isSuccess
                ? "bg-emerald-50 text-emerald-600 border border-emerald-200"
                : "bg-red-50 text-red-600 border border-red-200"
            }`}
          >
            {isSuccess ? (
              <CheckCircle2 className="h-4 w-4" />
            ) : (
              <AlertCircle className="h-4 w-4" />
            )}
          </div>

          <div className="flex-1 min-w-0">
            <p className="text-[13px] font-bold text-[#151415] leading-snug">
              {isSuccess ? "Acción completada" : "Ocurrió un problema"}
            </p>
            <p className="mt-0.5 text-[12.5px] text-neutral-600 leading-relaxed">{message}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar notificación"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-neutral-400 transition hover:bg-neutral-100 hover:text-[#151415] cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
