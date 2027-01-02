"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, Globe } from "lucide-react";
import {
  LOCALE_META,
  SUPPORTED_LOCALES,
  useI18n,
  type Locale,
} from "@/shared/i18n";

type LanguageSwitcherProps = {
  compact?: boolean;
  onSelect?: () => void;
};

export default function LanguageSwitcher({
  compact = false,
  onSelect,
}: LanguageSwitcherProps) {
  const { locale, setLocale, messages } = useI18n();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const handleChoose = (next: Locale) => {
    setLocale(next);
    setOpen(false);
    onSelect?.();
  };

  const current = LOCALE_META[locale];

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={messages.nav.languageAria}
        title={messages.nav.languageAria}
        className={`rounded-full bg-transparent hover:bg-black/[0.05] text-[#151415]/80 hover:text-[#151415] flex items-center gap-1.5 transition cursor-pointer ${
          compact ? "h-9 px-2 text-[12px]" : "h-9 px-2.5 text-[12.5px]"
        } font-semibold`}
      >
        <Globe className="w-3.5 h-3.5 text-neutral-500 shrink-0" />
        <span>{current.code}</span>
        <ChevronDown
          className={`w-3 h-3 text-neutral-400 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="listbox"
            aria-label={messages.nav.languageLabel}
            initial={{ opacity: 0, y: 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.97 }}
            transition={{ duration: 0.14, ease: "easeOut" }}
            className="absolute right-0 mt-2 w-[164px] rounded-2xl border border-black/10 bg-white p-1.5 shadow-[0_16px_40px_rgba(0,0,0,0.14)] z-[130]"
          >
            {SUPPORTED_LOCALES.map((code) => {
              const meta = LOCALE_META[code];
              const isSelected = code === locale;
              return (
                <button
                  key={code}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => handleChoose(code)}
                  className={`w-full px-3 py-2 rounded-xl flex items-center justify-between text-[13px] transition cursor-pointer ${
                    isSelected
                      ? "bg-[#FE6E3C]/10 text-[#FE6E3C] font-semibold"
                      : "text-[#151415] hover:bg-neutral-100 font-medium"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span className="text-[11px] font-bold tracking-wider opacity-70 w-5 text-left">
                      {meta.code}
                    </span>
                    <span>{meta.label}</span>
                  </span>
                  {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
