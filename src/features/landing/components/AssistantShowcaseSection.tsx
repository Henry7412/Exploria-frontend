"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Camera,
  Compass,
  MapPin,
  Mic,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { useI18n } from "@/shared/i18n";

type CapabilityId = "routes" | "voice" | "vision" | "personal";

const CAPABILITY_ASSETS: Record<
  CapabilityId,
  { icon: typeof Compass; image: string }
> = {
  routes: { icon: Compass, image: "/assets/Destinos/puenteDeLosSuspiros.jpg" },
  voice: { icon: Mic, image: "/assets/Gastronomia/ceviche.jpg" },
  vision: { icon: Camera, image: "/assets/Destinos/Huaca.jpg" },
  personal: { icon: SlidersHorizontal, image: "/assets/Destinos/centroDelLima.jpg" },
};

const CAPABILITY_ORDER: CapabilityId[] = ["routes", "voice", "vision", "personal"];
const AUTO_ADVANCE_MS = 6000;

type AssistantShowcaseSectionProps = {
  onAskAssistant: (prompt?: string) => void;
};

export default function AssistantShowcaseSection({
  onAskAssistant,
}: AssistantShowcaseSectionProps) {
  const { messages } = useI18n();
  const t = messages.showcase;
  const [activeId, setActiveId] = useState<CapabilityId>("routes");
  const [paused, setPaused] = useState(false);

  // Rotación automática fluida entre modos (se pausa al pasar el cursor o elegir manualmente)
  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setActiveId((prev) => {
        const idx = CAPABILITY_ORDER.indexOf(prev);
        return CAPABILITY_ORDER[(idx + 1) % CAPABILITY_ORDER.length];
      });
    }, AUTO_ADVANCE_MS);

    return () => window.clearInterval(timer);
  }, [paused]);

  const capabilities = useMemo(
    () =>
      CAPABILITY_ORDER.map((id) => {
        const copy = t.capabilities[id];
        const asset = CAPABILITY_ASSETS[id];
        return {
          id,
          icon: asset.icon,
          label: copy.label,
          shortTitle: copy.shortTitle,
          description: copy.description,
          userMessage: copy.userMessage,
          botMessage: copy.botMessage,
          recommendation: {
            title: copy.recTitle,
            subtitle: copy.recSubtitle,
            tag: copy.recTag,
            image: asset.image,
          },
          promptToSend: copy.promptToSend,
          badgeText: copy.badgeText || undefined,
        };
      }),
    [t]
  );

  const active = capabilities.find((c) => c.id === activeId) ?? capabilities[0];

  const handleSelectCapability = (id: CapabilityId) => {
    setActiveId(id);
    setPaused(true);
  };

  return (
    <section
      id="asistente"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="w-full bg-[#FAF9F7] py-16 sm:py-24 scroll-mt-[76px] overflow-hidden"
    >
      <div className="w-full max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Columna izquierda: propuesta de valor + tabs con barra de progreso */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55 }}
            className="min-w-0 lg:col-span-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full bg-[#FE6E3C]/10 px-3.5 py-1 text-[12px] font-bold uppercase tracking-[0.14em] text-[#FE6E3C] mb-4">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t.eyebrow}</span>
            </div>

            <h2 className="text-[28px] sm:text-[36px] font-extrabold text-[#151415] leading-[1.18] tracking-tight">
              {t.titleStart}{" "}
              <span className="text-[#FE6E3C]">{t.titleHighlight}</span>
            </h2>

            <p className="mt-4 text-[15px] text-neutral-600 leading-[1.7]">{t.subtitle}</p>

            {/* Tarjetas interactivas de modos */}
            <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {capabilities.map((cap) => {
                const Icon = cap.icon;
                const isSelected = cap.id === activeId;

                return (
                  <button
                    key={cap.id}
                    type="button"
                    onClick={() => handleSelectCapability(cap.id)}
                    className={`relative overflow-hidden text-left rounded-2xl p-4 border transition-all duration-200 cursor-pointer ${
                      isSelected
                        ? "bg-white border-[#FE6E3C] shadow-[0_12px_30px_rgba(254,110,60,0.12)]"
                        : "bg-white/60 border-neutral-200/80 hover:bg-white hover:border-neutral-300"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`h-9 w-9 rounded-xl flex items-center justify-center transition ${
                          isSelected
                            ? "bg-[#FE6E3C] text-white"
                            : "bg-neutral-100 text-[#151415]/80"
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </span>
                      <span className="font-bold text-[14px] text-[#151415]">{cap.shortTitle}</span>
                    </div>
                    <p className="mt-2.5 text-[12.5px] text-neutral-600 leading-[1.55]">
                      {cap.description}
                    </p>

                    {isSelected && !paused && (
                      <motion.span
                        key={`${cap.id}-progress`}
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: AUTO_ADVANCE_MS / 1000, ease: "linear" }}
                        style={{ transformOrigin: "left" }}
                        className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#FE6E3C]"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-7 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
              <button
                type="button"
                onClick={() => onAskAssistant(active.promptToSend)}
                className="h-[46px] px-6 rounded-full bg-[#FE6E3C] text-white text-[14px] font-semibold inline-flex items-center justify-center gap-2 shadow-[0_10px_28px_rgba(254,110,60,0.35)] hover:opacity-95 hover:-translate-y-0.5 transition cursor-pointer"
              >
                <span>{t.tryLiveBtn}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => onAskAssistant()}
                className="h-[46px] px-5 rounded-full bg-white border border-neutral-300 text-[#151415] text-[14px] font-semibold hover:border-[#FE6E3C] hover:text-[#FE6E3C] transition cursor-pointer"
              >
                {t.openChatBtn}
              </button>
            </div>
          </motion.div>

          {/* Columna derecha: preview animado del chatbot */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ delay: 0.12, duration: 0.55 }}
            className="min-w-0 lg:col-span-6"
          >
            <div className="relative w-full min-w-0 rounded-[24px] sm:rounded-[28px] bg-white border border-neutral-200/90 shadow-[0_24px_70px_rgba(0,0,0,0.09)] overflow-hidden">
              <div className="px-4 sm:px-5 py-3.5 sm:py-4 bg-white border-b border-neutral-200/80 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                  <div className="relative h-9 w-9 sm:h-10 sm:w-10 shrink-0 rounded-full bg-[#FE6E3C]/10 flex items-center justify-center">
                    <Image
                      src="/assets/LogoChat/logoChat.png"
                      alt="ExplorIA"
                      width={34}
                      height={34}
                      className="object-contain"
                    />
                    <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-white" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[13.5px] sm:text-[14px] font-bold text-[#151415] leading-tight truncate">
                      {t.botName}
                    </p>
                    <p className="text-[11px] sm:text-[11.5px] text-emerald-600 font-medium truncate">
                      {t.botStatus}
                    </p>
                  </div>
                </div>

                <span className="shrink-0 rounded-full bg-[#FE6E3C]/10 text-[#FE6E3C] px-2.5 sm:px-3 py-1 text-[11px] font-semibold">
                  {active.label}
                </span>
              </div>

              <div className="p-4 sm:p-6 min-h-[360px] sm:min-h-[390px] flex flex-col justify-between bg-gradient-to-b from-white to-[#FAF9F7]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={active.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.28 }}
                    className="space-y-4"
                  >
                    <div className="flex justify-end">
                      <div className="max-w-[82%] rounded-2xl rounded-tr-sm bg-[#151415] text-white px-4 py-3 text-[13px] leading-[1.55] shadow-sm">
                        {active.userMessage}
                      </div>
                    </div>

                    {active.badgeText && (
                      <div className="flex justify-center">
                        <span className="rounded-full bg-neutral-200/70 px-3 py-1 text-[11px] font-medium text-neutral-600">
                          {active.badgeText}
                        </span>
                      </div>
                    )}

                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.12, duration: 0.25 }}
                      className="flex justify-start"
                    >
                      <div className="max-w-[88%] rounded-2xl rounded-tl-sm bg-white border border-neutral-200/80 px-4 py-3 text-[13px] text-neutral-700 leading-[1.6] shadow-xs">
                        {active.botMessage}
                      </div>
                    </motion.div>

                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.22, duration: 0.25 }}
                      className="w-full sm:max-w-[88%] rounded-2xl bg-white border border-neutral-200/90 p-3 shadow-[0_10px_25px_rgba(0,0,0,0.06)] flex items-center gap-3"
                    >
                      <div className="relative h-14 w-16 sm:h-16 sm:w-20 rounded-xl overflow-hidden shrink-0">
                        <Image
                          src={active.recommendation.image}
                          alt={active.recommendation.title}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="inline-block text-[10.5px] font-bold uppercase tracking-wide text-[#FE6E3C]">
                          {active.recommendation.tag}
                        </span>
                        <p className="text-[13.5px] font-bold text-[#151415] truncate">
                          {active.recommendation.title}
                        </p>
                        <p className="text-[11.5px] text-neutral-500 flex items-center gap-1 truncate mt-0.5">
                          <MapPin className="w-3 h-3 text-[#FE6E3C] shrink-0" />
                          <span className="truncate">{active.recommendation.subtitle}</span>
                        </p>
                      </div>
                    </motion.div>
                  </motion.div>
                </AnimatePresence>

                <button
                  type="button"
                  onClick={() => onAskAssistant(active.promptToSend)}
                  className="mt-5 w-full rounded-full bg-white border border-neutral-200 hover:border-[#FE6E3C] px-4 py-2.5 flex items-center justify-between text-[13px] text-neutral-500 hover:text-[#151415] transition cursor-pointer shadow-xs"
                >
                  <span className="truncate">{t.askNowPlaceholder}</span>
                  <span className="h-7 w-7 rounded-full bg-[#FE6E3C] text-white flex items-center justify-center shrink-0">
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
