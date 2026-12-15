"use client";

import Image from "next/image";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Sparkles, UtensilsCrossed } from "lucide-react";

type DishCategory = "Todos" | "Platos bandera" | "Bebidas";

type Dish = {
  title: string;
  subtitle: string;
  tag: string;
  category: Exclude<DishCategory, "Todos">;
  image: string;
  prompt: string;
};

const DISH_CATEGORIES: DishCategory[] = ["Todos", "Platos bandera", "Bebidas"];

const DISHES: Dish[] = [
  {
    title: "Ceviche",
    subtitle: "Plato bandera de Lima: pesca fresca del Pacífico curada en limón con ají limo.",
    tag: "Imperdible",
    category: "Platos bandera",
    image: "/assets/Gastronomia/ceviche.jpg",
    prompt: "¿Dónde me recomiendas comer el mejor ceviche tradicional en Lima?",
  },
  {
    title: "Lomo Saltado",
    subtitle: "Obra maestra de la fusión chifa, salteado al wok entre Perú y Asia.",
    tag: "Fusión criolla",
    category: "Platos bandera",
    image: "/assets/Gastronomia/lomoSaltado.jpg",
    prompt: "Recomiéndame restaurantes tradicionales en Lima para probar un buen Lomo Saltado",
  },
  {
    title: "Pisco Sour",
    subtitle: "El cóctel nacional del Perú, equilibrado, aromático y perfecto para brindar.",
    tag: "Cóctel icónico",
    category: "Bebidas",
    image: "/assets/Gastronomia/pisco.jpg",
    prompt: "¿Cuáles son los mejores bares históricos en Lima para tomar un auténtico Pisco Sour?",
  },
  {
    title: "Chicha Morada",
    subtitle: "Refrescante bebida ancestral de maíz morado, piña, canela y limón.",
    tag: "Tradición",
    category: "Bebidas",
    image: "/assets/Gastronomia/chichaMorada.png",
    prompt: "Cuéntame sobre la Chicha Morada y qué platos limeños combinan mejor con ella",
  },
];

type GastronomySectionProps = {
  onAskAssistant: (prompt?: string) => void;
};

function DishCard({ dish, onAsk }: { dish: Dish; onAsk: (prompt: string) => void }) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.3 }}
      onClick={() => onAsk(dish.prompt)}
      className="group relative w-full h-[260px] sm:h-[280px] rounded-[24px] overflow-hidden shadow-[0_14px_34px_rgba(0,0,0,0.14)] cursor-pointer"
    >
      <Image
        src={dish.image}
        alt={dish.title}
        fill
        className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
      />

      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-black/20" />

      <div className="absolute top-4 left-4 z-20">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-black/45 backdrop-blur-md border border-white/15 px-3 py-1 text-[11.5px] font-medium text-white">
          <UtensilsCrossed className="w-3 h-3 text-[#FE6E3C]" />
          {dish.tag}
        </span>
      </div>

      <div className="absolute inset-x-4 bottom-4 z-20">
        <div className="rounded-2xl bg-white/85 backdrop-blur-xl px-4 py-3.5 shadow-[0_8px_30px_rgba(0,0,0,0.28)] flex items-center justify-between gap-3 transition-transform duration-300 group-hover:-translate-y-1">
          <div className="min-w-0">
            <h4 className="font-bold text-[16px] sm:text-[17px] text-[#151415] leading-tight truncate">
              {dish.title}
            </h4>
            <p
              className="mt-0.5 text-[12.5px] text-neutral-700 leading-snug line-clamp-1"
              title={dish.subtitle}
            >
              {dish.subtitle}
            </p>
            <span className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[#FE6E3C]">
              <Sparkles className="w-3 h-3" />
              Dónde probarlo con ExplorIA
            </span>
          </div>

          <button
            type="button"
            aria-label={`Preguntar sobre ${dish.title}`}
            onClick={(e) => {
              e.stopPropagation();
              onAsk(dish.prompt);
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

export default function GastronomySection({ onAskAssistant }: GastronomySectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<DishCategory>("Todos");

  const filteredDishes =
    selectedCategory === "Todos" ? DISHES : DISHES.filter((d) => d.category === selectedCategory);

  return (
    <div className="w-full bg-[#FAF9F7]">
      {/* INTRO GASTRONOMÍA */}
      <section
        id="gastronomia"
        className="w-full flex justify-center py-16 sm:py-24 scroll-mt-[80px]"
      >
        <div className="w-full max-w-[1200px] px-4 sm:px-6 lg:px-10">
          <div className="grid lg:grid-cols-2 gap-10 lg:gap-14 items-center">
            <motion.div
              initial={{ opacity: 0, x: -24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.55 }}
              className="max-w-xl"
            >
              <p className="text-[#FE6E3C] text-[14px] font-bold uppercase mb-2 tracking-[0.2em]">
                Gastronomía
              </p>

              <h2 className="text-[#151415] text-[28px] sm:text-[36px] font-extrabold leading-[1.18] mb-4">
                Un viaje de sabores que <span className="text-[#FE6E3C]">conquistó al mundo</span>
              </h2>

              <p className="text-neutral-600 text-[15px] leading-[1.75]">
                Cada plato es un destino en sí mismo. Ingredientes milenarios del mar y los Andes se
                encuentran con técnicas globales, creando una cocina única. Pídele a ExplorIA
                recomendaciones según tu presupuesto, distrito o preferencias alimenticias.
              </p>

              <button
                type="button"
                onClick={() =>
                  onAskAssistant(
                    "Ármame una ruta gastronómica por Lima con platos típicos y lugares recomendados"
                  )
                }
                className="mt-6 h-[44px] px-5 rounded-full bg-[#FE6E3C] text-white text-[13.5px] font-semibold inline-flex items-center gap-2 shadow-[0_8px_22px_rgba(254,110,60,0.3)] hover:opacity-95 hover:-translate-y-0.5 transition cursor-pointer"
              >
                <UtensilsCrossed className="w-4 h-4" />
                <span>Pedir ruta gastronómica a ExplorIA</span>
              </button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.55 }}
              className="relative w-full max-w-[520px] mx-auto h-[270px] sm:h-[340px]"
            >
              <div className="absolute top-0 right-0 w-[86%] h-[78%] rounded-[24px] shadow-[0_12px_45px_rgba(0,0,0,0.16)] overflow-hidden">
                <Image
                  src="/assets/Gastronomia/causa.jpg"
                  alt="Causa limeña gourmet"
                  fill
                  className="object-cover hover:scale-105 transition-transform duration-700"
                />
              </div>

              <div className="absolute bottom-0 left-0 bg-white rounded-[26px] shadow-[0_12px_32px_rgba(0,0,0,0.14)] p-[6px] w-[75%]">
                <div className="relative w-full h-[180px] sm:h-[220px] overflow-hidden rounded-[20px]">
                  <Image
                    src="/assets/Gastronomia/Anticucho.jpg"
                    alt="Anticucho peruano"
                    fill
                    className="object-cover hover:scale-105 transition-transform duration-700"
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* SABORES IMPERDIBLES */}
      <section className="w-full flex justify-center pb-20 sm:pb-24">
        <div className="w-full max-w-[1200px] px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-[#FE6E3C] text-[13px] font-bold uppercase tracking-[0.2em] mb-1.5">
                Sabores imperdibles
              </p>
              <h3 className="text-[#151415] text-[24px] sm:text-[32px] font-extrabold">
                El alma de Lima servida en un plato
              </h3>
            </div>

            <div className="flex flex-wrap gap-2">
              {DISH_CATEGORIES.map((category) => {
                const isActive = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={`h-[38px] px-4 rounded-full text-[13px] font-semibold transition cursor-pointer ${
                      isActive
                        ? "bg-[#FE6E3C] text-white shadow-[0_6px_18px_rgba(254,110,60,0.3)]"
                        : "bg-white border border-neutral-200 text-neutral-700 hover:border-[#FE6E3C]/50"
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>

          <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <AnimatePresence mode="popLayout">
              {filteredDishes.map((dish) => (
                <DishCard key={dish.title} dish={dish} onAsk={onAskAssistant} />
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
