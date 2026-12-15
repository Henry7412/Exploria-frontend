"use client";

import Image from "next/image";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Clock, MapPin, Sparkles } from "lucide-react";

type DestinationCategory = "Todos" | "Historia" | "Costa y Vistas" | "Museos";

type Destination = {
  title: string;
  subtitle: string;
  district: string;
  duration: string;
  category: Exclude<DestinationCategory, "Todos">;
  image: string;
  prompt: string;
};

const CATEGORIES: DestinationCategory[] = ["Todos", "Historia", "Costa y Vistas", "Museos"];

const DESTINATIONS: Destination[] = [
  {
    title: "Puente de los Suspiros",
    subtitle: "Cruza el puente bohemio de madera y descubre el arte urbano de Barranco.",
    district: "Barranco",
    duration: "1 – 2 h",
    category: "Costa y Vistas",
    image: "/assets/Destinos/puenteDeLosSuspiros.jpg",
    prompt: "Cuéntame sobre el Puente de los Suspiros en Barranco y qué hacer alrededor",
  },
  {
    title: "Centro Histórico de Lima",
    subtitle:
      "Plazas virreinales, balcones históricos y arquitectura declarada Patrimonio Cultural.",
    district: "Cercado de Lima",
    duration: "2 – 3 h",
    category: "Historia",
    image: "/assets/Destinos/centroDelLima.jpg",
    prompt: "Dame una guía para recorrer el Centro Histórico de Lima en medio día",
  },
  {
    title: "Huaca Pucllana",
    subtitle: "Impresionante pirámide ceremonial de adobe de la cultura Lima en pleno Miraflores.",
    district: "Miraflores",
    duration: "1.5 h",
    category: "Historia",
    image: "/assets/Destinos/Huaca.jpg",
    prompt: "Horarios, historia y consejos para visitar el Museo de Sitio Huaca Pucllana",
  },
  {
    title: "Museo Larco",
    subtitle: "Casona virreinal del siglo XVIII rodeada de jardines con arte precolombino único.",
    district: "Pueblo Libre",
    duration: "2 h",
    category: "Museos",
    image: "/assets/Destinos/museoLarco.jpg",
    prompt: "¿Qué hace especial al Museo Larco y cómo planear mi visita?",
  },
  {
    title: "Parque del Amor",
    subtitle: "Mosaicos vibrantes, la escultura El Beso y una de las mejores vistas al Pacífico.",
    district: "Miraflores",
    duration: "1 h",
    category: "Costa y Vistas",
    image: "/assets/Destinos/parqueDelAmor.jpg",
    prompt: "¿Cuál es la mejor hora para visitar el Parque del Amor y el Malecón de Miraflores?",
  },
  {
    title: "Faro de la Marina",
    subtitle: "Ícono costero sobre los acantilados de Miraflores, ideal para caminar al atardecer.",
    district: "Miraflores",
    duration: "1 h",
    category: "Costa y Vistas",
    image: "/assets/Destinos/faro.jpg",
    prompt: "Recomiéndame una caminata por el Faro de Miraflores y sus miradores cercanos",
  },
];

type DestinationSectionProps = {
  onAskAssistant: (prompt?: string) => void;
};

function DestinationCard({
  destination,
  onAsk,
}: {
  destination: Destination;
  onAsk: (prompt: string) => void;
}) {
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

        <span className="inline-flex items-center gap-1 rounded-full bg-black/45 backdrop-blur-md border border-white/15 px-3 py-1 text-[11.5px] font-medium text-white">
          <Clock className="w-3 h-3 text-white/80" />
          {destination.duration}
        </span>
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
            <span className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[#FE6E3C]">
              <Sparkles className="w-3 h-3" />
              Preguntar a ExplorIA
            </span>
          </div>

          <button
            type="button"
            aria-label={`Preguntar sobre ${destination.title}`}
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
  const [selectedCategory, setSelectedCategory] = useState<DestinationCategory>("Todos");

  const filteredDestinations =
    selectedCategory === "Todos"
      ? DESTINATIONS
      : DESTINATIONS.filter((d) => d.category === selectedCategory);

  return (
    <>
      {/* INTRO */}
      <section
        id="destinos"
        className="w-full bg-white flex justify-center py-16 sm:py-24 scroll-mt-[80px]"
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
                Destinos en Lima
              </p>
              <h2 className="text-[#151415] text-[28px] sm:text-[36px] font-extrabold leading-[1.18] mb-4">
                Descubre destinos maravillosos dentro de la{" "}
                <span className="text-[#FE6E3C]">Ciudad de los Reyes</span>
              </h2>
              <p className="text-neutral-600 text-[15px] leading-[1.75]">
                Desde acantilados frente al Pacífico y barrios bohemios llenos de arte hasta
                pirámides milenarias y balcones virreinales. Haz clic en cualquier lugar para pedir
                consejos, horarios y rutas personalizadas a tu asistente.
              </p>

              <button
                type="button"
                onClick={() =>
                  onAskAssistant(
                    "Sugiéreme los mejores lugares turísticos de Lima según la hora del día"
                  )
                }
                className="mt-6 h-[44px] px-5 rounded-full bg-[#151415] text-white text-[13.5px] font-semibold inline-flex items-center gap-2 hover:bg-[#FE6E3C] transition-colors cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>Armar mi ruta turística con IA</span>
              </button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.55 }}
              className="relative w-full max-w-[520px] mx-auto h-[270px] sm:h-[340px]"
            >
              <div className="absolute top-0 right-0 rounded-[24px] overflow-hidden shadow-[0_12px_45px_rgba(0,0,0,0.16)] w-[85%] h-[78%]">
                <Image
                  src="/assets/Destinos/parqueDelAmor.jpg"
                  alt="Parque del Amor"
                  fill
                  className="object-cover hover:scale-105 transition-transform duration-700"
                />
              </div>

              <div className="absolute bottom-0 left-0 bg-white rounded-[26px] shadow-[0_12px_32px_rgba(0,0,0,0.14)] p-[6px] w-[72%]">
                <div className="relative overflow-hidden rounded-[20px] h-[180px] sm:h-[220px]">
                  <Image
                    src="/assets/Destinos/faro.jpg"
                    alt="Faro de Miraflores"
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
      <section className="w-full bg-white flex justify-center pb-20 sm:pb-24">
        <div className="w-full max-w-[1200px] px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-[#FE6E3C] text-[13px] font-bold uppercase tracking-[0.2em] mb-1.5">
                Explora por categoría
              </p>
              <h3 className="text-[#151415] text-[24px] sm:text-[32px] font-extrabold">
                Destinos imperdibles de Lima
              </h3>
            </div>

            {/* Filtros */}
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((category) => {
                const isActive = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={`h-[38px] px-4 rounded-full text-[13px] font-semibold transition cursor-pointer ${
                      isActive
                        ? "bg-[#FE6E3C] text-white shadow-[0_6px_18px_rgba(254,110,60,0.3)]"
                        : "bg-neutral-100 text-neutral-700 hover:bg-neutral-200/80"
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>

          <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <AnimatePresence mode="popLayout">
              {filteredDestinations.map((destination) => (
                <DestinationCard
                  key={destination.title}
                  destination={destination}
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
