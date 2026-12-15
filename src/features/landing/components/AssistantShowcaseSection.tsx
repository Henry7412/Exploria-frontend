"use client";

import Image from "next/image";
import { useState } from "react";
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

type CapabilityId = "routes" | "voice" | "vision" | "personal";

type Capability = {
  id: CapabilityId;
  label: string;
  shortTitle: string;
  description: string;
  icon: typeof Compass;
  userMessage: string;
  botMessage: string;
  recommendation: {
    title: string;
    subtitle: string;
    tag: string;
    image: string;
  };
  promptToSend: string;
  badgeText?: string;
};

const CAPABILITIES: Capability[] = [
  {
    id: "routes",
    label: "Rutas",
    shortTitle: "Itinerarios al instante",
    description:
      "Dile cuántas horas tienes o en qué distrito estás y ExplorIA arma una ruta lógica con paradas imperdibles.",
    icon: Compass,
    userMessage: "Tengo una tarde libre en Barranco, ¿qué me recomiendas hacer?",
    botMessage:
      "¡Plan perfecto! Empieza cruzando el Puente de los Suspiros, baja por la Bajada de Baños rumbo al mar y cierra viendo el atardecer en un café con vista al Pacífico.",
    recommendation: {
      title: "Puente de los Suspiros",
      subtitle: "Barranco · Ideal al atardecer (17:00 – 19:00)",
      tag: "Ruta sugerida",
      image: "/assets/Destinos/puenteDeLosSuspiros.jpg",
    },
    promptToSend: "Tengo una tarde libre en Barranco, ¿qué ruta me recomiendas?",
  },
  {
    id: "voice",
    label: "Voz",
    shortTitle: "Habla mientras caminas",
    description:
      "¿Estás recorriendo la ciudad y no quieres escribir? Graba un audio y tu asistente lo transcribe y responde al instante.",
    icon: Mic,
    userMessage: "🎤 “Recomiéndame dónde probar un buen ceviche cerca de Miraflores”",
    botMessage:
      "Aquí tienes una selección fresca cerca del malecón: busca ceviche clásico de pesca del día acompañado de chicha morada bien fría.",
    recommendation: {
      title: "Ruta del Ceviche Limeño",
      subtitle: "Miraflores · Almuerzo tradicional",
      tag: "Consulta por voz",
      image: "/assets/Gastronomia/ceviche.jpg",
    },
    promptToSend: "Recomiéndame los mejores lugares para comer ceviche cerca de Miraflores",
    badgeText: "Audio transcrito en segundos",
  },
  {
    id: "vision",
    label: "Fotos",
    shortTitle: "Envía fotos de lo que ves",
    description:
      "Toma una foto de un monumento, museo o plato típico y ExplorIA te cuenta su historia, contexto y datos curiosos.",
    icon: Camera,
    userMessage: "📷 ¿Qué lugar es este y cuánto tiempo toma recorrerlo?",
    botMessage:
      "Es la Huaca Pucllana en Miraflores, un centro ceremonial de adobe de la cultura Lima (siglo V). El recorrido guiado dura aprox. 1 hora y también tiene vista nocturna.",
    recommendation: {
      title: "Huaca Pucllana",
      subtitle: "Miraflores · Cultura preínca",
      tag: "Reconocimiento visual",
      image: "/assets/Destinos/Huaca.jpg",
    },
    promptToSend: "Cuéntame la historia y datos clave para visitar la Huaca Pucllana",
  },
  {
    id: "personal",
    label: "Tu estilo",
    shortTitle: "Guía con tu personalidad",
    description:
      "Elige tono de voz (amigable, divertido, serio) y perspectiva (guía local, historiador, crítico gastronómico).",
    icon: SlidersHorizontal,
    userMessage: "Modo Historiador + Tono Entusiasta: cuéntame sobre el Centro de Lima",
    botMessage:
      "¡Prepárate para viajar al siglo XVI! Fundada en 1535, la Plaza Mayor y sus balcones virreinales guardan siglos de arquitectura, catacumbas y tradición limeña.",
    recommendation: {
      title: "Centro Histórico de Lima",
      subtitle: "Patrimonio Cultural de la Humanidad",
      tag: "Perspectiva: Historiador",
      image: "/assets/Destinos/centroDelLima.jpg",
    },
    promptToSend: "Cuéntame como historiador los lugares imperdibles del Centro Histórico de Lima",
  },
];

type AssistantShowcaseSectionProps = {
  onAskAssistant: (prompt?: string) => void;
};

export default function AssistantShowcaseSection({
  onAskAssistant,
}: AssistantShowcaseSectionProps) {
  const [activeId, setActiveId] = useState<CapabilityId>("routes");
  const active = CAPABILITIES.find((c) => c.id === activeId) ?? CAPABILITIES[0];

  return (
    <section
      id="asistente"
      className="w-full bg-[#FAF9F7] py-20 sm:py-24 scroll-mt-[80px] overflow-hidden"
    >
      <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Columna izquierda: propuesta de valor + tabs */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full bg-[#FE6E3C]/10 px-3.5 py-1 text-[12px] font-bold uppercase tracking-[0.14em] text-[#FE6E3C] mb-4">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Tu compañero de viaje IA</span>
            </div>

            <h2 className="text-[28px] sm:text-[36px] font-extrabold text-[#151415] leading-[1.18] tracking-tight">
              Un asistente virtual diseñado para{" "}
              <span className="text-[#FE6E3C]">explorar Lima como local</span>
            </h2>

            <p className="mt-4 text-[15px] text-neutral-600 leading-[1.7]">
              Olvídate de buscar en diez pestañas. Haz clic en cada modo para ver cómo ExplorIA te
              ayuda antes y durante tu recorrido.
            </p>

            {/* Tarjetas interactivas de modos */}
            <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {CAPABILITIES.map((cap) => {
                const Icon = cap.icon;
                const isSelected = cap.id === activeId;

                return (
                  <button
                    key={cap.id}
                    type="button"
                    onClick={() => setActiveId(cap.id)}
                    className={`text-left rounded-2xl p-4 border transition-all duration-200 cursor-pointer ${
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
                  </button>
                );
              })}
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onAskAssistant(active.promptToSend)}
                className="h-[46px] px-6 rounded-full bg-[#FE6E3C] text-white text-[14px] font-semibold inline-flex items-center gap-2 shadow-[0_10px_28px_rgba(254,110,60,0.35)] hover:opacity-95 hover:-translate-y-0.5 transition cursor-pointer"
              >
                <span>Probar este ejemplo en vivo</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => onAskAssistant()}
                className="h-[46px] px-5 rounded-full bg-white border border-neutral-300 text-[#151415] text-[14px] font-semibold hover:border-[#FE6E3C] hover:text-[#FE6E3C] transition cursor-pointer"
              >
                Abrir chat libre
              </button>
            </div>
          </motion.div>

          {/* Columna derecha: preview animado del chatbot */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ delay: 0.12, duration: 0.55 }}
            className="lg:col-span-6"
          >
            <div className="relative rounded-[28px] bg-white border border-neutral-200/90 shadow-[0_24px_70px_rgba(0,0,0,0.09)] overflow-hidden">
              {/* Header del mockup */}
              <div className="px-5 py-4 bg-white border-b border-neutral-200/80 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="relative h-10 w-10 rounded-full bg-[#FE6E3C]/10 flex items-center justify-center">
                    <Image
                      src="/assets/LogoChat/logoChat.png"
                      alt="ExplorIA"
                      width={34}
                      height={34}
                      className="object-contain"
                    />
                    <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-white" />
                  </div>
                  <div>
                    <p className="text-[14px] font-bold text-[#151415] leading-tight">
                      ExplorIA Asistente
                    </p>
                    <p className="text-[11.5px] text-emerald-600 font-medium">
                      En línea · Respondiendo sobre Lima
                    </p>
                  </div>
                </div>

                <span className="rounded-full bg-[#FE6E3C]/10 text-[#FE6E3C] px-3 py-1 text-[11px] font-semibold">
                  {active.label}
                </span>
              </div>

              {/* Conversación animada */}
              <div className="p-5 sm:p-6 min-h-[390px] flex flex-col justify-between bg-gradient-to-b from-white to-[#FAF9F7]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={active.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.25 }}
                    className="space-y-4"
                  >
                    {/* Mensaje usuario */}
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

                    {/* Respuesta bot */}
                    <div className="flex justify-start">
                      <div className="max-w-[88%] rounded-2xl rounded-tl-sm bg-white border border-neutral-200/80 px-4 py-3 text-[13px] text-neutral-700 leading-[1.6] shadow-xs">
                        {active.botMessage}
                      </div>
                    </div>

                    {/* Tarjeta recomendada */}
                    <div className="max-w-[88%] rounded-2xl bg-white border border-neutral-200/90 p-3 shadow-[0_10px_25px_rgba(0,0,0,0.06)] flex items-center gap-3.5">
                      <div className="relative h-16 w-20 rounded-xl overflow-hidden shrink-0">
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
                    </div>
                  </motion.div>
                </AnimatePresence>

                {/* Pie interactivo del mockup */}
                <button
                  type="button"
                  onClick={() => onAskAssistant(active.promptToSend)}
                  className="mt-5 w-full rounded-full bg-white border border-neutral-200 hover:border-[#FE6E3C] px-4 py-2.5 flex items-center justify-between text-[13px] text-neutral-500 hover:text-[#151415] transition cursor-pointer shadow-xs"
                >
                  <span className="truncate">Preguntar esto ahora a ExplorIA...</span>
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
