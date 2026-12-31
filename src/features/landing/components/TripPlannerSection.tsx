"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Clock,
  Compass,
  Landmark,
  MapPin,
  Sparkles,
  Sun,
  UtensilsCrossed,
} from "lucide-react";
import { useI18n } from "@/shared/i18n";

type DurationKey = "halfDay" | "fullDay";
type VibeKey = "food" | "culture" | "coast";
type ZoneKey = "miraflores" | "barranco" | "centro";

const ZONE_IMAGES: Record<ZoneKey, string> = {
  miraflores: "/assets/Destinos/parqueDelAmor.jpg",
  barranco: "/assets/Destinos/puenteDeLosSuspiros.jpg",
  centro: "/assets/Destinos/centroDelLima.jpg",
};

const VIBE_ICONS: Record<VibeKey, typeof UtensilsCrossed> = {
  food: UtensilsCrossed,
  culture: Landmark,
  coast: Sun,
};

type TripPlannerSectionProps = {
  onAskAssistant: (prompt: string) => void;
};

export default function TripPlannerSection({ onAskAssistant }: TripPlannerSectionProps) {
  const { messages, format } = useI18n();
  const t = messages.planner;

  const [duration, setDuration] = useState<DurationKey>("fullDay");
  const [vibe, setVibe] = useState<VibeKey>("food");
  const [zone, setZone] = useState<ZoneKey>("barranco");

  const stops = useMemo(() => {
    const zoneStops = t.stops[zone][vibe];
    const all = [
      { slotKey: "morning" as const, slotLabel: t.slots.morning, ...zoneStops.morning },
      { slotKey: "lunch" as const, slotLabel: t.slots.lunch, ...zoneStops.lunch },
      { slotKey: "sunset" as const, slotLabel: t.slots.sunset, ...zoneStops.sunset },
    ];
    return duration === "halfDay" ? all.slice(0, 2) : all;
  }, [t, zone, vibe, duration]);

  const handleCustomize = () => {
    const stopsSummary = stops.map((s) => s.place).join(", ");
    const prompt = format(t.promptTemplate, {
      duration: t.durations[duration],
      vibe: t.vibes[vibe],
      zone: t.zones[zone],
      stops: stopsSummary,
    });
    onAskAssistant(prompt);
  };

  return (
    <section className="w-full bg-white py-16 sm:py-24 border-y border-neutral-100">
      <div className="w-full max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#FE6E3C]/10 px-3.5 py-1 text-[12px] font-bold uppercase tracking-[0.16em] text-[#FE6E3C] mb-3">
            <Compass className="w-3.5 h-3.5" />
            <span>{t.eyebrow}</span>
          </div>
          <h2 className="text-[28px] sm:text-[38px] font-extrabold text-[#151415] leading-[1.15] tracking-tight">
            {t.titleStart} <span className="text-[#FE6E3C]">{t.titleHighlight}</span>
          </h2>
          <p className="mt-3 text-[15px] text-neutral-600 leading-relaxed">{t.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Controles interactivos */}
          <div className="min-w-0 lg:col-span-5 rounded-[24px] sm:rounded-[28px] border border-neutral-200/90 bg-[#FAF9F7] p-5 sm:p-7 flex flex-col justify-between gap-6">
            <div className="space-y-6">
              {/* Paso 1: Duración */}
              <div>
                <p className="text-[12.5px] font-bold uppercase tracking-wider text-neutral-500 mb-3">
                  {t.durationLabel}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {(["halfDay", "fullDay"] as DurationKey[]).map((key) => {
                    const active = duration === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setDuration(key)}
                        className={`h-11 rounded-2xl px-3.5 text-[13px] font-semibold border transition flex items-center justify-center gap-2 cursor-pointer ${
                          active
                            ? "bg-[#151415] text-white border-[#151415] shadow-sm"
                            : "bg-white text-[#151415] border-neutral-200 hover:border-[#FE6E3C]/60"
                        }`}
                      >
                        <Clock className={`w-3.5 h-3.5 ${active ? "text-[#FE6E3C]" : "text-neutral-400"}`} />
                        <span>{t.durations[key]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Paso 2: Estilo */}
              <div>
                <p className="text-[12.5px] font-bold uppercase tracking-wider text-neutral-500 mb-3">
                  {t.vibeLabel}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-2">
                  {(["food", "culture", "coast"] as VibeKey[]).map((key) => {
                    const Icon = VIBE_ICONS[key];
                    const active = vibe === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setVibe(key)}
                        className={`h-11 rounded-2xl px-4 text-[13px] font-semibold border transition flex items-center gap-2.5 cursor-pointer ${
                          active
                            ? "bg-[#FE6E3C] text-white border-[#FE6E3C] shadow-[0_8px_20px_rgba(254,110,60,0.28)]"
                            : "bg-white text-[#151415] border-neutral-200 hover:border-[#FE6E3C]/60"
                        }`}
                      >
                        <Icon className={`w-4 h-4 shrink-0 ${active ? "text-white" : "text-[#FE6E3C]"}`} />
                        <span>{t.vibes[key]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Paso 3: Zona */}
              <div>
                <p className="text-[12.5px] font-bold uppercase tracking-wider text-neutral-500 mb-3">
                  {t.zoneLabel}
                </p>
                <div className="flex flex-wrap gap-2">
                  {(["miraflores", "barranco", "centro"] as ZoneKey[]).map((key) => {
                    const active = zone === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setZone(key)}
                        className={`h-10 rounded-full px-4 text-[13px] font-semibold border transition inline-flex items-center gap-1.5 cursor-pointer ${
                          active
                            ? "bg-[#151415] text-white border-[#151415]"
                            : "bg-white text-neutral-700 border-neutral-200 hover:border-[#FE6E3C]/60"
                        }`}
                      >
                        <MapPin className={`w-3.5 h-3.5 ${active ? "text-[#FE6E3C]" : "text-neutral-400"}`} />
                        <span>{t.zones[key]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Vista previa animada del itinerario */}
          <div className="min-w-0 lg:col-span-7 rounded-[24px] sm:rounded-[28px] border border-neutral-200/90 bg-white shadow-[0_20px_60px_rgba(0,0,0,0.06)] overflow-hidden flex flex-col">
            {/* Cabecera visual con foto de la zona elegida */}
            <div className="relative h-[160px] sm:h-[180px] w-full overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.div
                  key={zone}
                  initial={{ opacity: 0, scale: 1.05 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35 }}
                  className="absolute inset-0"
                >
                  <Image
                    src={ZONE_IMAGES[zone]}
                    alt={t.zones[zone]}
                    fill
                    className="object-cover"
                  />
                </motion.div>
              </AnimatePresence>
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-black/20" />

              <div className="relative z-10 h-full p-5 sm:p-6 flex flex-col justify-between">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/20 px-3 py-1 text-[11px] font-semibold text-white">
                    <Sparkles className="w-3 h-3 text-[#FE6E3C]" />
                    {t.previewTag}
                  </span>
                  <span className="rounded-full bg-black/45 backdrop-blur-md px-3 py-1 text-[11px] font-semibold text-white/95">
                    {format(t.stopsCount, { count: stops.length })}
                  </span>
                </div>

                <div>
                  <p className="text-[20px] sm:text-[23px] font-extrabold text-white leading-tight">
                    {t.zones[zone]} · {t.vibes[vibe]}
                  </p>
                  <p className="text-[12.5px] text-white/80 mt-0.5">{t.durations[duration]}</p>
                </div>
              </div>
            </div>

            {/* Línea de tiempo */}
            <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between">
              <AnimatePresence mode="wait">
                <motion.ol
                  key={`${duration}-${vibe}-${zone}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.24 }}
                  className="relative space-y-5 pl-6 before:content-[''] before:absolute before:left-[9px] before:top-2 before:bottom-2 before:w-[2px] before:bg-neutral-200"
                >
                  {stops.map((stop, idx) => (
                    <li key={stop.slotKey} className="relative">
                      <span
                        className={`absolute -left-6 top-1 flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${
                          idx === 0
                            ? "bg-[#FE6E3C] text-white ring-4 ring-[#FE6E3C]/15"
                            : "bg-[#151415] text-white ring-4 ring-neutral-100"
                        }`}
                      >
                        {idx + 1}
                      </span>

                      <div className="flex flex-wrap items-center gap-2 text-[11.5px] font-bold uppercase tracking-wider text-[#FE6E3C]">
                        <span>{stop.slotLabel}</span>
                        <span className="text-neutral-300">•</span>
                        <span className="text-neutral-500 font-semibold">{stop.time}</span>
                      </div>

                      <p className="mt-0.5 text-[15px] font-bold text-[#151415]">{stop.place}</p>
                      <p className="mt-0.5 text-[13px] text-neutral-600 leading-relaxed">
                        {stop.note}
                      </p>
                    </li>
                  ))}
                </motion.ol>
              </AnimatePresence>

              <div className="mt-7 pt-5 border-t border-neutral-100 flex flex-col sm:flex-row items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleCustomize}
                  className="w-full sm:w-auto h-[46px] px-6 rounded-full bg-[#FE6E3C] text-white text-[14px] font-semibold inline-flex items-center justify-center gap-2 shadow-[0_10px_24px_rgba(254,110,60,0.34)] hover:opacity-95 hover:-translate-y-0.5 transition cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{t.ctaBtn}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
