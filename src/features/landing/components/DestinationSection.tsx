"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, BookOpen, Clock, MapPin, Sparkles } from "lucide-react";
import { getDestinationSlugById } from "@/features/guide/data/guide.catalog";
import { SaveToRouteButton } from "@/features/route-planner";
import { useI18n } from "@/shared/i18n";

type DestinationCategoryKey = "all" | "history" | "coast" | "museums";
type DestinationItemKey = "puente" | "centro" | "huaca" | "larco" | "parque" | "faro";

type Destination = {
  id: DestinationItemKey;
  title: string;
  subtitle: string;
  district: string;
  duration: string;
  category: Exclude<DestinationCategoryKey, "all">;
  image: string;
  prompt: string;
};

const CATEGORY_KEYS: DestinationCategoryKey[] = ["all", "history", "coast", "museums"];

const DESTINATION_CONFIG: Array<{
  id: DestinationItemKey;
  category: Exclude<DestinationCategoryKey, "all">;
  image: string;
}> = [
  { id: "puente", category: "coast", image: "/assets/Destinos/puenteDeLosSuspiros.jpg" },
  { id: "centro", category: "history", image: "/assets/Destinos/centroDelLima.jpg" },
  { id: "huaca", category: "history", image: "/assets/Destinos/Huaca.jpg" },
  { id: "larco", category: "museums", image: "/assets/Destinos/museoLarco.jpg" },
  { id: "parque", category: "coast", image: "/assets/Destinos/parqueDelAmor.jpg" },
  { id: "faro", category: "coast", image: "/assets/Destinos/faro.jpg" },
];

type DestinationSectionProps = {
  onAskAssistant: (prompt?: string) => void;
};

function DestinationCard({
  destination,
  askLabel,
  askAria,
  onAsk,
}: {
  destination: Destination;
  askLabel: string;
  askAria: string;
  onAsk: (prompt: string) => void;
}) {
  const slug = getDestinationSlugById(destination.id);

  return (
    <motion.article
      layout
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.3 }}
      onClick={() => onAsk(destination.prompt)}
      className="group relative w-full h-[270px] sm:h-[300px] rounded-[24px] overflow-hidden shadow-[0_14px_34px_rgba(0,0,0,0.14)] cursor-pointer"
    >
      <Image
        src={destination.image}
        alt={destination.title}
        fill
        className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
      />

      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-black/20 transition-opacity duration-300 group-hover:from-black/80" />

      {/* Badges superiores */}
      <div className="absolute top-4 left-4 right-4 z-20 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1 rounded-full bg-black/45 backdrop-blur-md border border-white/15 px-3 py-1 text-[11.5px] font-medium text-white">
          <MapPin className="w-3 h-3 text-[#FE6E3C]" />
          {destination.district}
        </span>

        <div className="flex items-center gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-full bg-black/45 backdrop-blur-md border border-white/15 px-3 py-1 text-[11.5px] font-medium text-white">
            <Clock className="w-3 h-3 text-white/80" />
            {destination.duration}
          </span>

          <SaveToRouteButton
            variant="card"
            item={{
              id: `destination:${slug}`,
              slug,
              kind: "destination",
              title: destination.title,
              subtitle: destination.subtitle,
              meta: destination.district,
              image: destination.image,
              prompt: destination.prompt,
            }}
          />
        </div>
      </div>

      {/* Contenido inferior */}
      <div className="absolute inset-x-4 bottom-4 z-20">
        <div className="rounded-2xl bg-white/85 backdrop-blur-xl px-4 py-3.5 shadow-[0_8px_30px_rgba(0,0,0,0.28)] flex items-center justify-between gap-3 transition-transform duration-300 group-hover:-translate-y-1">
          <div className="min-w-0">
            <h4 className="font-bold text-[16px] sm:text-[17px] text-[#151415] leading-tight truncate">
              {destination.title}
            </h4>
            <p
              className="mt-0.5 text-[12.5px] text-neutral-700 leading-snug line-clamp-1"
              title={destination.subtitle}
            >
              {destination.subtitle}
            </p>
            <div className="mt-1.5 flex items-center gap-3">
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#FE6E3C]">
                <Sparkles className="w-3 h-3" />
                {askLabel}
              </span>
              <Link
                href={`/destinos/${slug}`}
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-neutral-700 hover:text-[#151415] underline-offset-2 hover:underline"
              >
                <BookOpen className="w-3 h-3" />
                <span>Ver guía</span>
              </Link>
            </div>
          </div>

          <button
            type="button"
            aria-label={askAria}
            onClick={(e) => {
              e.stopPropagation();
              onAsk(destination.prompt);
            }}
            className="w-[40px] h-[40px] flex items-center justify-center rounded-full bg-[#FE6E3C] text-white group-hover:scale-110 transition-transform shrink-0 cursor-pointer shadow-[0_6px_16px_rgba(254,110,60,0.4)]"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </motion.article>
  );
}

export default function DestinationSection({ onAskAssistant }: DestinationSectionProps) {
  const { messages, format } = useI18n();
  const t = messages.destinations;
  const [selectedCategory, setSelectedCategory] = useState<DestinationCategoryKey>("all");

  const destinations = useMemo<Destination[]>(
    () =>
      DESTINATION_CONFIG.map((cfg) => ({
        id: cfg.id,
        category: cfg.category,
        image: cfg.image,
        ...t.items[cfg.id],
      })),
    [t]
  );

  const filteredDestinations =
    selectedCategory === "all"
      ? destinations
      : destinations.filter((d) => d.category === selectedCategory);

  return (
    <>
      {/* INTRO */}
      <section
        id="destinos"
        className="w-full bg-white flex justify-center py-14 sm:py-22 scroll-mt-[76px]"
      >
        <div className="w-full max-w-[1380px] px-4 sm:px-6 lg:px-10 xl:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-center">
            <motion.div
              initial={{ opacity: 0, x: -24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.55 }}
              className="min-w-0 max-w-xl"
            >
              <p className="text-[#FE6E3C] text-[14px] font-bold uppercase mb-2 tracking-[0.2em]">
                {t.eyebrow}
              </p>
              <h2 className="text-[#151415] text-[28px] sm:text-[36px] font-extrabold leading-[1.18] mb-4">
                {t.titleStart}{" "}
                <span className="text-[#FE6E3C]">{t.titleHighlight}</span>
              </h2>
              <p className="text-neutral-600 text-[15px] leading-[1.75]">{t.description}</p>

              <button
                type="button"
                onClick={() => onAskAssistant(t.ctaPrompt)}
                className="mt-6 h-[44px] px-5 rounded-full bg-[#151415] text-white text-[13.5px] font-semibold inline-flex items-center gap-2 hover:bg-[#FE6E3C] transition-colors cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>{t.ctaBtn}</span>
              </button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.55 }}
              className="relative min-w-0 w-full max-w-[580px] mx-auto h-[260px] sm:h-[360px]"
            >
              <div className="absolute top-0 right-0 rounded-[24px] overflow-hidden shadow-[0_12px_45px_rgba(0,0,0,0.16)] w-[85%] h-[78%]">
                <Image
                  src="/assets/Destinos/parqueDelAmor.jpg"
                  alt={t.items.parque.title}
                  fill
                  className="object-cover hover:scale-105 transition-transform duration-700"
                />
              </div>

              <div className="absolute bottom-0 left-0 bg-white rounded-[26px] shadow-[0_12px_32px_rgba(0,0,0,0.14)] p-[6px] w-[72%]">
                <div className="relative overflow-hidden rounded-[20px] h-[180px] sm:h-[220px]">
                  <Image
                    src="/assets/Destinos/faro.jpg"
                    alt={t.items.faro.title}
                    fill
                    className="object-cover hover:scale-105 transition-transform duration-700"
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* GRID INTERACTIVO DE DESTINOS */}
      <section className="w-full bg-white flex justify-center pb-16 sm:pb-24">
        <div className="w-full max-w-[1380px] px-4 sm:px-6 lg:px-10 xl:px-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-[#FE6E3C] text-[13px] font-bold uppercase tracking-[0.2em] mb-1.5">
                {t.gridEyebrow}
              </p>
              <h3 className="text-[#151415] text-[24px] sm:text-[32px] font-extrabold">
                {t.gridTitle}
              </h3>
            </div>

            {/* Filtros */}
            <div className="flex flex-wrap gap-2">
              {CATEGORY_KEYS.map((categoryKey) => {
                const isActive = selectedCategory === categoryKey;
                return (
                  <button
                    key={categoryKey}
                    type="button"
                    onClick={() => setSelectedCategory(categoryKey)}
                    className={`h-[38px] px-4 rounded-full text-[13px] font-semibold transition cursor-pointer ${
                      isActive
                        ? "bg-[#FE6E3C] text-white shadow-[0_6px_18px_rgba(254,110,60,0.3)]"
                        : "bg-neutral-100 text-neutral-700 hover:bg-neutral-200/80"
                    }`}
                  >
                    {t.categories[categoryKey]}
                  </button>
                );
              })}
            </div>
          </div>

          <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <AnimatePresence mode="popLayout">
              {filteredDestinations.map((destination) => (
                <DestinationCard
                  key={destination.id}
                  destination={destination}
                  askLabel={t.askExplorIA}
                  askAria={format(t.askAboutAria, { title: destination.title })}
                  onAsk={onAskAssistant}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>
    </>
  );
}
