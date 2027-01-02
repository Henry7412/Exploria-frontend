"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowDown, MapPin, Send, Sparkles } from "lucide-react";
import { useI18n } from "@/shared/i18n";

const NAV_HEIGHT = 76;

type HeroSectionProps = {
  onAskAssistant: (prompt?: string) => void;
};

export default function HeroSection({ onAskAssistant }: HeroSectionProps) {
  const { messages } = useI18n();
  const t = messages.hero;

  const [query, setQuery] = useState("");
  const [promptIndex, setPromptIndex] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [deleting, setDeleting] = useState(false);

  const prompts = t.quickPrompts;
  const activePrompt = prompts[promptIndex % prompts.length] ?? t.inputPlaceholder;

  // Efecto typewriter suave para el placeholder del input cuando está vacío
  useEffect(() => {
    if (query.length > 0 || prompts.length === 0) return;

    const target = prompts[promptIndex % prompts.length] ?? "";
    const delay = !deleting
      ? charCount < target.length
        ? 42
        : 2200
      : charCount > 0
        ? 22
        : 320;

    const timer = window.setTimeout(() => {
      if (!deleting) {
        if (charCount < target.length) {
          setCharCount((c) => c + 1);
        } else {
          setDeleting(true);
        }
      } else if (charCount > 0) {
        setCharCount((c) => c - 1);
      } else {
        setDeleting(false);
        setPromptIndex((i) => (i + 1) % prompts.length);
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [query.length, prompts, promptIndex, charCount, deleting]);

  const animatedPlaceholder =
    charCount > 0 ? `${activePrompt.slice(0, charCount)}|` : t.inputPlaceholder;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    onAskAssistant(trimmed || undefined);
    setQuery("");
  };

  return (
    <section
      id="inicio"
      className="relative w-full scroll-mt-[76px]"
      style={{ paddingTop: NAV_HEIGHT }}
    >
      <div className="relative min-h-[calc(100dvh-76px)] w-full overflow-hidden flex flex-col justify-between">
        {/* Fondo panorámico con movimiento Ken Burns sutil */}
        <Image
          src="/assets/Destinos/limaPanoramica.jpg"
          alt={t.bgAlt}
          fill
          priority
          className="object-cover animate-kenBurns"
        />

        {/* Gradiente cinematográfico que deja brillar la costa de Lima */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/80" />

        {/* Contenido central con mayor respiración */}
        <div className="relative z-10 flex-1 flex items-center w-full max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-10 sm:py-16 lg:py-20">
          <div className="w-full flex flex-col items-center text-center">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-full bg-white/14 backdrop-blur-md border border-white/25 px-3.5 sm:px-4 py-1.5 text-[11.5px] sm:text-[13px] font-medium text-white mb-5 sm:mb-6"
            >
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
              </span>
              <span>{t.pillAi}</span>
              <span className="text-white/50 hidden sm:inline">•</span>
              <span className="inline-flex items-center gap-1 text-white/95">
                <MapPin className="w-3.5 h-3.5 text-[#FE6E3C]" />
                {t.pillLocation}
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08, duration: 0.6 }}
              className="text-[32px] sm:text-[54px] md:text-[66px] font-extrabold leading-[1.08] sm:leading-[1.06] tracking-tight text-white max-w-4xl drop-shadow-[0_6px_26px_rgba(0,0,0,0.55)]"
            >
              {t.titleStart}{" "}
              <span className="text-[#FE6E3C]">{t.titleHighlight}</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.18, duration: 0.6 }}
              className="mt-4 sm:mt-5 text-[14.5px] sm:text-[18px] md:text-[19px] text-white/90 max-w-2xl leading-[1.55]"
            >
              {t.subtitle}
            </motion.p>

            {/* Barra interactiva con placeholder animado */}
            <motion.form
              onSubmit={handleSubmit}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.28, duration: 0.6 }}
              className="mt-6 sm:mt-8 w-full max-w-2xl"
            >
              <div className="flex items-center gap-1.5 sm:gap-2 rounded-full bg-white/95 backdrop-blur-xl p-1.5 pl-4 sm:p-2 sm:pl-5 shadow-[0_24px_64px_rgba(0,0,0,0.38)] border border-white/70 focus-within:ring-2 focus-within:ring-[#FE6E3C]">
                <Sparkles className="w-5 h-5 text-[#FE6E3C] shrink-0 hidden sm:block" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={animatedPlaceholder}
                  className="flex-1 bg-transparent border-0 outline-none text-[13.5px] sm:text-[15px] text-[#151415] placeholder:text-neutral-500 min-w-0"
                />
                <button
                  type="submit"
                  className="h-[40px] sm:h-[44px] px-4 sm:px-6 rounded-full bg-[#FE6E3C] text-white text-[13px] sm:text-[14px] font-semibold flex items-center gap-1.5 sm:gap-2 hover:opacity-95 active:scale-[0.98] transition shrink-0 cursor-pointer shadow-[0_6px_20px_rgba(254,110,60,0.4)]"
                >
                  <span>{t.askBtn}</span>
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.form>

            {/* Sugerencias clicables */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.38, duration: 0.55 }}
              className="mt-5 flex flex-wrap justify-center gap-2 max-w-3xl"
            >
              {prompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => onAskAssistant(prompt)}
                  className="rounded-full bg-white/12 hover:bg-white/25 backdrop-blur-md border border-white/20 px-3.5 py-1.5 text-[12px] sm:text-[13px] text-white/95 transition hover:-translate-y-0.5 cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </motion.div>

            {/* CTA de scroll limpio */}
            <motion.button
              type="button"
              onClick={() =>
                document.querySelector("#asistente")?.scrollIntoView({ behavior: "smooth" })
              }
              animate={{ y: [0, 5, 0] }}
              transition={{ repeat: Infinity, duration: 2.2, ease: "easeInOut" }}
              aria-label={t.scrollAria}
              className="mt-9 inline-flex items-center gap-1.5 text-white/80 hover:text-white text-[13px] font-medium cursor-pointer"
            >
              <span>{t.scrollCta}</span>
              <ArrowDown className="w-4 h-4" />
            </motion.button>
          </div>
        </div>

        {/* Franja inferior dinámica (marquee verdaderamente infinito sin saltos ni huecos) */}
        <div className="relative z-10 w-full border-t border-white/15 bg-black/55 backdrop-blur-md overflow-hidden py-3.5">
          <div className="animate-marquee flex items-center text-[12.5px] sm:text-[13px] font-medium text-white/85 whitespace-nowrap">
            {[0, 1].map((trackIdx) => (
              <div
                key={trackIdx}
                aria-hidden={trackIdx === 1}
                className="flex shrink-0 items-center gap-8 pr-8"
              >
                {[...t.marqueeItems, ...t.marqueeItems, ...t.marqueeItems].map((item, idx) => (
                  <span
                    key={`${trackIdx}-${item}-${idx}`}
                    className="inline-flex shrink-0 items-center gap-2"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#FE6E3C]" />
                    <span>{item}</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
