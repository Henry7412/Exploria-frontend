"use client";

import Image from "next/image";
import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowDown, Camera, Compass, MapPin, Mic, Send, Sparkles } from "lucide-react";

const NAV_HEIGHT = 80;

const QUICK_PROMPTS = [
  "Ármame una ruta de 1 día por Barranco y Miraflores",
  "¿Dónde comer el mejor ceviche en Lima?",
  "Lugares históricos imperdibles en el Centro de Lima",
  "Planes con buena vista al atardecer",
];

type HeroSectionProps = {
  onAskAssistant: (prompt?: string) => void;
};

export default function HeroSection({ onAskAssistant }: HeroSectionProps) {
  const [query, setQuery] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    onAskAssistant(trimmed || undefined);
    setQuery("");
  };

  return (
    <section
      id="inicio"
      className="relative w-full scroll-mt-[80px]"
      style={{ paddingTop: NAV_HEIGHT }}
    >
      <div className="relative min-h-[calc(100vh-80px)] w-full overflow-hidden flex items-center">
        <Image
          src="/assets/Destinos/limaPanoramica.jpg"
          alt="Vista panorámica de Lima"
          fill
          priority
          className="object-cover scale-[1.03]"
        />

        {/* Gradiente editorial para alto contraste */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/65 via-black/45 to-black/75" />

        <div className="relative z-10 w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-20">
          <div className="flex flex-col items-center text-center">
            {/* Pill superior de estado */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 rounded-full bg-white/15 backdrop-blur-md border border-white/25 px-4 py-1.5 text-[12px] sm:text-[13px] font-medium text-white mb-6"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
              </span>
              <span>Asistente Virtual de Turismo IA</span>
              <span className="text-white/50">•</span>
              <span className="inline-flex items-center gap-1 text-white/95">
                <MapPin className="w-3.5 h-3.5 text-[#FE6E3C]" />
                Lima, Perú
              </span>
            </motion.div>

            {/* Título principal */}
            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.65 }}
              className="text-[38px] sm:text-[54px] md:text-[68px] font-extrabold leading-[1.06] tracking-tight text-white max-w-4xl drop-shadow-[0_4px_20px_rgba(0,0,0,0.65)]"
            >
              Descubre Lima con tu{" "}
              <span className="text-[#FE6E3C]">guía turístico inteligente</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.22, duration: 0.65 }}
              className="mt-5 text-[15px] sm:text-[18px] md:text-[20px] text-white/90 max-w-2xl leading-[1.5]"
            >
              Rutas a medida, joyas gastronómicas, cultura y recomendaciones al instante por texto,
              voz o fotos con ExplorIA.
            </motion.p>

            {/* Barra interactiva conectada al chatbot */}
            <motion.form
              onSubmit={handleSubmit}
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.34, duration: 0.65 }}
              className="mt-8 w-full max-w-2xl"
            >
              <div className="flex items-center gap-2 rounded-full bg-white/95 backdrop-blur-xl p-2 pl-5 shadow-[0_20px_60px_rgba(0,0,0,0.35)] border border-white/60 focus-within:ring-2 focus-within:ring-[#FE6E3C]">
                <Sparkles className="w-5 h-5 text-[#FE6E3C] shrink-0 hidden sm:block" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="¿Qué quieres explorar hoy en Lima? Pregúntale a ExplorIA..."
                  className="flex-1 bg-transparent border-0 outline-none text-[14px] sm:text-[15px] text-[#151415] placeholder:text-neutral-500 min-w-0"
                />
                <button
                  type="submit"
                  className="h-[44px] px-5 sm:px-6 rounded-full bg-[#FE6E3C] text-white text-[13px] sm:text-[14px] font-semibold flex items-center gap-2 hover:opacity-95 active:scale-[0.98] transition shrink-0 cursor-pointer shadow-[0_6px_20px_rgba(254,110,60,0.4)]"
                >
                  <span>Preguntar</span>
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.form>

            {/* Sugerencias clicables */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.46, duration: 0.6 }}
              className="mt-5 flex flex-wrap justify-center gap-2 max-w-3xl"
            >
              {QUICK_PROMPTS.map((prompt) => (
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

            {/* Badges de capacidades */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.58, duration: 0.6 }}
              className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-3 w-full max-w-2xl"
            >
              <div className="flex items-center justify-center gap-2.5 rounded-2xl bg-black/35 backdrop-blur-md border border-white/15 px-4 py-3 text-white/90 text-[13px]">
                <Compass className="w-4 h-4 text-[#FE6E3C] shrink-0" />
                <span>Rutas y destinos en segundos</span>
              </div>
              <div className="flex items-center justify-center gap-2.5 rounded-2xl bg-black/35 backdrop-blur-md border border-white/15 px-4 py-3 text-white/90 text-[13px]">
                <Mic className="w-4 h-4 text-[#FE6E3C] shrink-0" />
                <span>Consulta por texto o voz</span>
              </div>
              <div className="flex items-center justify-center gap-2.5 rounded-2xl bg-black/35 backdrop-blur-md border border-white/15 px-4 py-3 text-white/90 text-[13px]">
                <Camera className="w-4 h-4 text-[#FE6E3C] shrink-0" />
                <span>Envía fotos de lugares y platos</span>
              </div>
            </motion.div>

            {/* Indicador de scroll */}
            <motion.button
              type="button"
              onClick={() =>
                document.querySelector("#asistente")?.scrollIntoView({ behavior: "smooth" })
              }
              animate={{ y: [0, 6, 0] }}
              transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
              aria-label="Explorar más"
              className="mt-10 inline-flex items-center gap-1.5 text-white/80 hover:text-white text-[13px] font-medium cursor-pointer"
            >
              <span>Descubre cómo funciona</span>
              <ArrowDown className="w-4 h-4" />
            </motion.button>
          </div>
        </div>
      </div>
    </section>
  );
}
