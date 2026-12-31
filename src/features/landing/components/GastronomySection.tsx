"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, BookOpen, Sparkles, UtensilsCrossed } from "lucide-react";
import { getGastronomySlugById } from "@/features/guide/data/guide.catalog";
import { SaveToRouteButton } from "@/features/route-planner";
import { useI18n } from "@/shared/i18n";

type DishCategoryKey = "all" | "flagship" | "drinks";
type DishItemKey = "ceviche" | "lomo" | "pisco" | "chicha";

type Dish = {
  id: DishItemKey;
  title: string;
  subtitle: string;
  tag: string;
  category: Exclude<DishCategoryKey, "all">;
  image: string;
  prompt: string;
};

const DISH_CATEGORY_KEYS: DishCategoryKey[] = ["all", "flagship", "drinks"];

const DISH_CONFIG: Array<{
  id: DishItemKey;
  category: Exclude<DishCategoryKey, "all">;
  image: string;
}> = [
  { id: "ceviche", category: "flagship", image: "/assets/Gastronomia/ceviche.jpg" },
  { id: "lomo", category: "flagship", image: "/assets/Gastronomia/lomoSaltado.jpg" },
  { id: "pisco", category: "drinks", image: "/assets/Gastronomia/pisco.jpg" },
  { id: "chicha", category: "drinks", image: "/assets/Gastronomia/chichaMorada.png" },
];

type GastronomySectionProps = {
  onAskAssistant: (prompt?: string) => void;
};

function BentoDishCard({
  dish,
  featured,
  featuredBadge,
  whereToTry,
  askAria,
  onAsk,
}: {
  dish: Dish;
  featured: boolean;
  featuredBadge: string;
  whereToTry: string;
  askAria: string;
  onAsk: (prompt: string) => void;
}) {
  const slug = getGastronomySlugById(dish.id);

  return (
    <motion.article
      layout
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.3 }}
      onClick={() => onAsk(dish.prompt)}
      className={`group relative w-full rounded-[26px] overflow-hidden border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.4)] cursor-pointer ${
        featured ? "lg:row-span-2 min-h-[340px] lg:min-h-[540px]" : "min-h-[255px]"
      }`}
    >
      <Image
        src={dish.image}
        alt={dish.title}
        fill
        className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
      />

      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/15 transition-opacity duration-300 group-hover:from-black/90" />

      <div className="absolute top-4 left-4 right-4 z-20 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-black/55 backdrop-blur-md border border-white/15 px-3 py-1 text-[11.5px] font-medium text-white">
          <UtensilsCrossed className="w-3 h-3 text-[#FE6E3C]" />
          {dish.tag}
        </span>

        <div className="flex items-center gap-1.5">
          {featured && (
            <span className="rounded-full bg-[#FE6E3C] px-3 py-1 text-[11px] font-bold text-white shadow-md">
              {featuredBadge}
            </span>
          )}

          <SaveToRouteButton
            variant="card"
            item={{
              id: `gastronomy:${slug}`,
              slug,
              kind: "gastronomy",
              title: dish.title,
              subtitle: dish.subtitle,
              meta: dish.tag,
              image: dish.image,
              prompt: dish.prompt,
            }}
          />
        </div>
      </div>

      <div className="absolute inset-x-5 bottom-5 z-20 flex items-end justify-between gap-4">
        <div className="min-w-0">
          <h4
            className={`font-extrabold text-white leading-tight ${
              featured ? "text-[26px] sm:text-[32px]" : "text-[20px] sm:text-[22px]"
            }`}
          >
            {dish.title}
          </h4>
          <p
            className={`mt-1.5 text-white/80 leading-relaxed ${
              featured ? "text-[14px] max-w-md" : "text-[13px] line-clamp-2"
            }`}
          >
            {dish.subtitle}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#FE6E3C] group-hover:translate-x-0.5 transition-transform">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{whereToTry}</span>
            </span>
            <Link
              href={`/gastronomia/${slug}`}
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1 text-[12px] font-semibold text-white/85 hover:text-white underline-offset-2 hover:underline"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Ver guía</span>
            </Link>
          </div>
        </div>

        <button
          type="button"
          aria-label={askAria}
          onClick={(e) => {
            e.stopPropagation();
            onAsk(dish.prompt);
          }}
          className="w-[42px] h-[42px] flex items-center justify-center rounded-full bg-white text-[#151415] group-hover:bg-[#FE6E3C] group-hover:text-white group-hover:scale-105 transition shrink-0 cursor-pointer shadow-lg"
        >
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </motion.article>
  );
}

export default function GastronomySection({ onAskAssistant }: GastronomySectionProps) {
  const { messages, format } = useI18n();
  const t = messages.gastronomy;
  const [selectedCategory, setSelectedCategory] = useState<DishCategoryKey>("all");

  const dishes = useMemo<Dish[]>(
    () =>
      DISH_CONFIG.map((cfg) => ({
        id: cfg.id,
        category: cfg.category,
        image: cfg.image,
        ...t.items[cfg.id],
      })),
    [t]
  );

  const filteredDishes =
    selectedCategory === "all" ? dishes : dishes.filter((d) => d.category === selectedCategory);

  const showBentoLayout = selectedCategory === "all";

  return (
    <section
      id="gastronomia"
      className="w-full bg-[#151415] text-white py-16 sm:py-24 scroll-mt-[76px] relative overflow-hidden"
    >
      {/* Brillo ambiental sutil */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 h-[360px] w-[360px] rounded-full bg-[#FE6E3C]/12 blur-[120px]"
      />

      <div className="relative z-10 w-full max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12">
        {/* Cabecera editorial oscura */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
          <div className="max-w-2xl">
            <p className="text-[#FE6E3C] text-[13px] font-bold uppercase tracking-[0.2em] mb-2.5">
              {t.eyebrow}
            </p>
            <h2 className="text-[30px] sm:text-[40px] font-extrabold leading-[1.14] tracking-tight text-white">
              {t.titleStart} <span className="text-[#FE6E3C]">{t.titleHighlight}</span>
            </h2>
            <p className="mt-4 text-[15px] text-white/70 leading-[1.7]">{t.description}</p>
          </div>

          <div className="flex flex-col items-start lg:items-end gap-4 shrink-0">
            <button
              type="button"
              onClick={() => onAskAssistant(t.ctaPrompt)}
              className="h-[46px] px-6 rounded-full bg-[#FE6E3C] text-white text-[13.5px] font-semibold inline-flex items-center gap-2 shadow-[0_10px_28px_rgba(254,110,60,0.35)] hover:opacity-95 hover:-translate-y-0.5 transition cursor-pointer"
            >
              <UtensilsCrossed className="w-4 h-4" />
              <span>{t.ctaBtn}</span>
            </button>

            <div className="flex flex-wrap gap-2">
              {DISH_CATEGORY_KEYS.map((categoryKey) => {
                const isActive = selectedCategory === categoryKey;
                return (
                  <button
                    key={categoryKey}
                    type="button"
                    onClick={() => setSelectedCategory(categoryKey)}
                    className={`h-[36px] px-4 rounded-full text-[12.5px] font-semibold transition cursor-pointer ${
                      isActive
                        ? "bg-white text-[#151415]"
                        : "bg-white/10 text-white/80 hover:bg-white/18 border border-white/10"
                    }`}
                  >
                    {t.categories[categoryKey]}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bento Grid asimétrico en modo Todos, 2 columnas equilibradas en filtros */}
        <motion.div
          layout
          className={
            showBentoLayout
              ? "grid grid-cols-1 lg:grid-cols-12 gap-5"
              : "grid grid-cols-1 sm:grid-cols-2 gap-5"
          }
        >
          <AnimatePresence mode="popLayout">
            {filteredDishes.map((dish, idx) => {
              const isHero = showBentoLayout && idx === 0;
              const colClass = showBentoLayout
                ? idx === 0
                  ? "lg:col-span-6 lg:row-span-2"
                  : idx === 1
                    ? "lg:col-span-6"
                    : "lg:col-span-3"
                : "";

              return (
                <div key={dish.id} className={`min-w-0 ${colClass}`}>
                  <BentoDishCard
                    dish={dish}
                    featured={isHero}
                    featuredBadge={t.featuredBadge}
                    whereToTry={t.whereToTry}
                    askAria={format(t.askAboutAria, { title: dish.title })}
                    onAsk={onAskAssistant}
                  />
                </div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
