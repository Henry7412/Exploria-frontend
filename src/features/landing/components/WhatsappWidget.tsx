"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Clock, Sparkles, X } from "lucide-react";
import { useI18n } from "@/shared/i18n";

type Props = {
  phoneE164?: string;
  message?: string;
  position?: "bottom-right" | "bottom-left";
  comingSoon?: boolean;
  onOpenChat?: () => void;
};

function buildWaLink(phoneE164: string, message?: string) {
  const base = `https://wa.me/${phoneE164}`;
  if (!message?.trim()) return base;
  return `${base}?text=${encodeURIComponent(message.trim())}`;
}

function WhatsappIcon({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path
        fill="currentColor"
        d="M19.11 17.73c-.28-.14-1.63-.8-1.88-.9-.25-.09-.43-.14-.61.14-.18.28-.7.9-.86 1.08-.16.18-.32.21-.6.07-.28-.14-1.17-.43-2.23-1.36-.82-.72-1.38-1.6-1.54-1.88-.16-.28-.02-.43.12-.57.12-.12.28-.32.42-.48.14-.16.18-.28.28-.46.09-.18.04-.35-.02-.5-.07-.14-.61-1.46-.83-2-.22-.53-.44-.46-.61-.47h-.52c-.18 0-.46.07-.7.35-.25.28-.93.91-.93 2.2 0 1.29.95 2.54 1.08 2.72.14.18 1.87 2.85 4.54 4 2.67 1.15 2.67.77 3.15.72.48-.05 1.54-.63 1.76-1.24.22-.61.22-1.14.16-1.24-.07-.11-.25-.18-.53-.32z"
      />
      <path
        fill="currentColor"
        d="M16.03 3.2c-7.05 0-12.78 5.63-12.78 12.55 0 2.2.58 4.26 1.6 6.06L3.2 28.8l7.2-1.88c1.74.94 3.73 1.48 5.63 1.48 7.05 0 12.78-5.63 12.78-12.55 0-6.92-5.73-12.65-12.78-12.65zm0 22.58c-1.72 0-3.34-.5-4.71-1.37l-.34-.21-4.27 1.12 1.14-4.09-.22-.33c-.96-1.37-1.52-3.03-1.52-4.8 0-4.73 3.96-8.57 8.92-8.57 4.96 0 8.92 3.84 8.92 8.57 0 4.73-3.96 8.68-8.92 8.68z"
      />
    </svg>
  );
}

export default function WhatsappWidget({
  phoneE164,
  message = "Hola, ¿puedes ayudarme?",
  position = "bottom-right",
  comingSoon = true,
  onOpenChat,
}: Props) {
  const { messages } = useI18n();
  const t = messages.whatsapp;
  const [open, setOpen] = useState(false);

  const pos = position === "bottom-left" ? "left-3 sm:left-6" : "right-3 sm:right-6";
  const isComingSoon = comingSoon || !phoneE164;

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const sharedFabClasses = [
    "fixed z-[75]",
    "bottom-[76px] sm:bottom-24",
    pos,
    "w-12 h-12 sm:w-[56px] sm:h-[56px]",
    "rounded-full",
    "shadow-lg",
    "flex items-center justify-center",
    "bg-[#25D366] text-white",
    "hover:scale-105 transition-transform cursor-pointer",
  ].join(" ");

  if (!isComingSoon && phoneE164) {
    const href = buildWaLink(phoneE164, message);
    return (
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        aria-label={t.buttonAria}
        className={sharedFabClasses}
      >
        <WhatsappIcon className="w-6 h-6 sm:w-[26px] sm:h-[26px]" />
      </a>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={t.buttonAria}
        title={t.buttonTitle}
        className={sharedFabClasses}
      >
        <WhatsappIcon className="w-6 h-6 sm:w-[26px] sm:h-[26px]" />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="whatsapp-phase2-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-[160] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs"
            onClick={() => setOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="relative w-full max-w-md rounded-3xl border border-neutral-200 bg-white p-6 sm:p-7 shadow-[0_24px_70px_rgba(0,0,0,0.22)]"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={t.closeAria}
                className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full text-neutral-400 transition hover:bg-neutral-100 hover:text-[#151415] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-200 bg-emerald-50 text-[#25D366]">
                  <WhatsappIcon className="h-7 w-7" />
                </div>

                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11.5px] font-bold text-emerald-700">
                  <Clock className="h-3.5 w-3.5" />
                  {t.badge}
                </span>

                <h2
                  id="whatsapp-phase2-title"
                  className="mt-3 text-[21px] font-extrabold text-[#151415] leading-tight"
                >
                  {t.title}
                </h2>

                <p className="mt-2.5 text-[13.5px] text-neutral-600 leading-relaxed">
                  {t.description}
                </p>
              </div>

              <div className="mt-5 rounded-2xl border border-neutral-200/80 bg-[#FAF9F7] px-4 py-3.5 flex items-start gap-3 text-left">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#FE6E3C]/10 text-[#FE6E3C]">
                  <Sparkles className="h-4 w-4" />
                </span>
                <p className="text-[12.5px] text-neutral-700 leading-relaxed">
                  {t.highlight}
                </p>
              </div>

              <div className="mt-6 flex flex-col sm:flex-row gap-2.5">
                {onOpenChat && (
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      onOpenChat();
                    }}
                    className="h-[44px] flex-1 rounded-full bg-[#FE6E3C] text-white text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 shadow-[0_8px_22px_rgba(254,110,60,0.32)] transition hover:opacity-95 cursor-pointer"
                  >
                    <span>{t.openWebAssistant}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className={[
                    "h-[44px] rounded-full border border-neutral-200 bg-white px-5 text-[13.5px] font-semibold text-[#151415] transition hover:bg-neutral-50 cursor-pointer",
                    onOpenChat ? "sm:w-auto" : "w-full",
                  ].join(" ")}
                >
                  {t.gotIt}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
