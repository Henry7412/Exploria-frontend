"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, CheckCircle2, Info, LogOut, X } from "lucide-react";

export type AppToastTone = "success" | "info" | "logout" | "error";

export type ShowToastInput = {
  title: string;
  description?: string;
  tone?: AppToastTone;
  durationMs?: number;
};

type ToastItem = {
  id: string;
  title: string;
  description?: string;
  tone: AppToastTone;
};

type ToastContextValue = {
  showToast: (input: ShowToastInput) => void;
  dismissToast: (id: string) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

const TONE_STYLES: Record<
  AppToastTone,
  { border: string; iconBg: string; iconColor: string; Icon: typeof CheckCircle2 }
> = {
  success: {
    border: "border-emerald-200/90",
    iconBg: "bg-emerald-50",
    iconColor: "text-emerald-600",
    Icon: CheckCircle2,
  },
  logout: {
    border: "border-neutral-200",
    iconBg: "bg-neutral-100",
    iconColor: "text-[#151415]",
    Icon: LogOut,
  },
  info: {
    border: "border-[#FE6E3C]/25",
    iconBg: "bg-[#FE6E3C]/10",
    iconColor: "text-[#FE6E3C]",
    Icon: Info,
  },
  error: {
    border: "border-red-200",
    iconBg: "bg-red-50",
    iconColor: "text-red-600",
    Icon: AlertCircle,
  },
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timersRef = useRef<Map<string, number>>(new Map());

  const dismissToast = useCallback((id: string) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      window.clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    ({ title, description, tone = "info", durationMs = 3600 }: ShowToastInput) => {
      const id =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

      setToasts((prev) => [...prev.slice(-2), { id, title, description, tone }]);

      const timer = window.setTimeout(() => {
        timersRef.current.delete(id);
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, durationMs);

      timersRef.current.set(id, timer);
    },
    []
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      timers.clear();
    };
  }, []);

  const value = useMemo<ToastContextValue>(
    () => ({ showToast, dismissToast }),
    [showToast, dismissToast]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}

      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed top-[92px] right-4 sm:right-6 z-[200] flex flex-col gap-2.5 w-[calc(100vw-32px)] max-w-[360px]"
      >
        <AnimatePresence>
          {toasts.map((toast) => {
            const style = TONE_STYLES[toast.tone];
            const Icon = style.Icon;
            return (
              <motion.div
                key={toast.id}
                role="status"
                initial={{ opacity: 0, y: -12, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.96 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                className={`pointer-events-auto rounded-2xl border bg-white/95 backdrop-blur-md px-4 py-3 shadow-[0_14px_38px_rgba(0,0,0,0.12)] flex items-start gap-3 ${style.border}`}
              >
                <span
                  className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${style.iconBg} ${style.iconColor}`}
                >
                  <Icon className="h-4 w-4" />
                </span>

                <div className="min-w-0 flex-1 pt-0.5">
                  <p className="text-[13px] font-bold text-[#151415] leading-snug">
                    {toast.title}
                  </p>
                  {toast.description && (
                    <p className="mt-0.5 text-[12px] text-neutral-500 leading-snug">
                      {toast.description}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => dismissToast(toast.id)}
                  aria-label="Cerrar notificación"
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-neutral-400 transition hover:bg-neutral-100 hover:text-[#151415] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return {
      showToast: () => {},
      dismissToast: () => {},
    };
  }
  return ctx;
}
