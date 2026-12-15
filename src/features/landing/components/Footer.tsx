"use client";

import Image from "next/image";
import { ArrowRight, Sparkles } from "lucide-react";
import { FaFacebookF, FaInstagram } from "react-icons/fa";

const QUICK_LINKS = [
  { label: "Inicio", href: "#inicio" },
  { label: "Asistente IA", href: "#asistente" },
  { label: "Destinos", href: "#destinos" },
  { label: "Gastronomía", href: "#gastronomia" },
  { label: "Planes", href: "#planes" },
  { label: "Paquetes", href: "#paquetes" },
];

type FooterProps = {
  onOpenChat?: () => void;
};

export default function Footer({ onOpenChat }: FooterProps) {
  const scrollTo = (href: string) => {
    document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <footer className="bg-[#F8F8F8] text-[#151415] mt-10">
      {/* CTA Banner del Asistente */}
      {onOpenChat && (
        <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-10 pt-12">
          <div className="rounded-[28px] bg-[#151415] text-white px-6 sm:px-10 py-8 sm:py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-[0_20px_50px_rgba(0,0,0,0.14)]">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.18em] text-[#FE6E3C] mb-2">
                <Sparkles className="w-3.5 h-3.5" />
                ExplorIA · Asistente 24/7
              </span>
              <h3 className="text-[22px] sm:text-[26px] font-extrabold leading-tight">
                ¿Listo para descubrir lo mejor de Lima?
              </h3>
              <p className="mt-2 text-[14px] text-white/75 leading-relaxed">
                Pregúntale a nuestro asistente virtual por rutas, cevicherías, museos o consejos en
                tiempo real.
              </p>
            </div>

            <button
              type="button"
              onClick={onOpenChat}
              className="h-[46px] px-6 rounded-full bg-[#FE6E3C] text-white text-[14px] font-semibold inline-flex items-center gap-2 hover:opacity-95 hover:-translate-y-0.5 transition shrink-0 cursor-pointer shadow-[0_10px_24px_rgba(254,110,60,0.35)]"
            >
              <span>Iniciar conversación</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-10 pt-14 pb-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="max-w-[320px]">
            <div className="flex items-center gap-3 mb-4">
              <Image
                src="/assets/LogoFooter/Logo.svg"
                alt="ExplorIA Logo"
                width={150}
                height={56}
                className="h-auto w-auto"
              />
            </div>

            <p className="text-gray-600 leading-[1.6] text-[14px]">
              Tu asistente virtual turístico inteligente para descubrir destinos, cultura y
              gastronomía en Lima, Perú.
            </p>
          </div>

          <div>
            <h4 className="font-bold text-[#151415] mb-3 text-[14px]">Acceso Rápido</h4>
            <ul className="space-y-2 text-gray-600 text-[14px]">
              {QUICK_LINKS.map((link) => (
                <li key={link.href}>
                  <button
                    type="button"
                    onClick={() => scrollTo(link.href)}
                    className="hover:text-[#FE6E3C] transition-colors cursor-pointer"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-[#151415] mb-3 text-[14px]">Contáctanos</h4>
            <p className="text-gray-700 text-[14px]">+51 995496207</p>
            <p className="text-gray-700 text-[14px] mt-1">henryvillegas2000@gmail.com</p>
          </div>

          <div>
            <h4 className="font-bold text-[#151415] mb-4 text-[14px]">Redes Sociales</h4>
            <div className="flex gap-4 text-[22px]">
              <FaInstagram className="text-gray-600 cursor-pointer hover:text-[#FE6E3C] transition-colors" />
              <FaFacebookF className="text-gray-600 cursor-pointer hover:text-[#1877F2] transition-colors" />
            </div>
          </div>
        </div>
      </div>

      <div className="w-full border-t border-[#E6E6E6]" />

      <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-10 py-6 text-[12px] text-gray-500">
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-6 items-center justify-between">
          <p className="text-center sm:text-left">
            © {new Date().getFullYear()} ExplorIA. Todos los derechos reservados
          </p>
          <p className="text-center sm:text-right">
            Políticas y Privacidad | Términos y Condiciones
          </p>
        </div>
      </div>
    </footer>
  );
}
