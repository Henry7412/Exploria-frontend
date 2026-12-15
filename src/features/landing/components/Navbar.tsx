"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, Sparkles, X } from "lucide-react";
import { useAuth } from "@/features/auth";

const sections = [
  { label: "Inicio", href: "#inicio" },
  { label: "Asistente IA", href: "#asistente" },
  { label: "Destinos", href: "#destinos" },
  { label: "Gastronomía", href: "#gastronomia" },
  { label: "Planes", href: "#planes" },
  { label: "Paquetes", href: "#paquetes" },
];

type Props = {
  setOpenRegister: (open: boolean) => void;
  setOpenLogin: (open: boolean) => void;
  onOpenChat: () => void;
};

export default function Navbar({ setOpenRegister, setOpenLogin, onOpenChat }: Props) {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeHref, setActiveHref] = useState("#inicio");

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);

      const scrollPos = window.scrollY + 180;
      for (let i = sections.length - 1; i >= 0; i--) {
        const el = document.querySelector(sections[i].href) as HTMLElement | null;
        if (el && el.offsetTop <= scrollPos) {
          setActiveHref(sections[i].href);
          break;
        }
      }
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
  };

  const onNavClick = (href: string) => {
    setMobileOpen(false);
    setActiveHref(href);
    const el = document.querySelector(href);
    el?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      <nav
        className={`fixed top-0 left-0 w-full h-[80px] z-[100] flex items-center transition-all duration-300 ${
          scrolled
            ? "bg-white/90 backdrop-blur-xl shadow-[0_4px_24px_rgba(0,0,0,0.08)] border-b border-black/5"
            : "bg-[#F8F8F8]/95 backdrop-blur-md shadow-[0_2px_8px_rgba(0,0,0,0.06)]"
        }`}
      >
        <div className="w-full max-w-[1440px] mx-auto flex justify-between items-center px-4 sm:px-6 lg:px-10 gap-4">
          <button
            type="button"
            className="flex items-center gap-2 cursor-pointer shrink-0"
            onClick={() => onNavClick("#inicio")}
            aria-label="Ir al inicio"
          >
            <Image
              src="/assets/LogoFooter/Logo.svg"
              alt="ExplorIA"
              width={110}
              height={40}
              className="object-contain"
              priority
            />
          </button>

          <ul className="hidden lg:flex items-center gap-7 text-[14px] font-medium text-[#151415] list-none">
            {sections.map((item) => {
              const isActive = activeHref === item.href;
              return (
                <li key={item.href}>
                  <button
                    type="button"
                    onClick={() => onNavClick(item.href)}
                    className={`relative py-1 transition-colors duration-200 cursor-pointer ${
                      isActive
                        ? "text-[#FE6E3C] font-semibold"
                        : "text-[#151415]/80 hover:text-[#FE6E3C]"
                    }`}
                  >
                    {item.label}
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-pill"
                        className="absolute left-0 right-0 -bottom-1 h-[2.5px] rounded-full bg-[#FE6E3C]"
                      />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="hidden lg:flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenChat}
              className="h-[40px] px-4 rounded-full border border-[#FE6E3C]/30 bg-[#FE6E3C]/10 text-[#FE6E3C] text-[13px] font-semibold flex items-center gap-1.5 hover:bg-[#FE6E3C] hover:text-white transition cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Asistente</span>
            </button>

            {user ? (
              <div className="flex items-center gap-3 pl-2">
                <span className="text-[14px] font-medium text-[#151415]">
                  Hola,{" "}
                  <span className="font-semibold">
                    {user.names} {user.lastNames ?? ""}
                  </span>
                </span>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="text-[13px] font-semibold text-[#FE6E3C] hover:underline bg-transparent border-none outline-none cursor-pointer"
                >
                  Cerrar sesión
                </button>
              </div>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setOpenLogin(true)}
                  className="h-[40px] px-4 rounded-full text-[13px] font-semibold text-[#151415] hover:bg-black/5 transition cursor-pointer"
                >
                  Iniciar Sesión
                </button>

                <button
                  type="button"
                  onClick={() => setOpenRegister(true)}
                  className="h-[40px] px-5 flex items-center justify-center bg-[#FE6E3C] text-white text-[13px] font-semibold rounded-full shadow-[0_6px_18px_rgba(254,110,60,0.3)] hover:opacity-95 hover:-translate-y-0.5 transition cursor-pointer"
                >
                  Regístrate
                </button>
              </>
            )}
          </div>

          <div className="flex lg:hidden items-center gap-2">
            <button
              type="button"
              onClick={onOpenChat}
              className="h-9 px-3 rounded-full bg-[#FE6E3C]/10 text-[#FE6E3C] text-[12px] font-semibold flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Chat IA</span>
            </button>

            <button
              type="button"
              className="w-10 h-10 rounded-xl hover:bg-black/5 flex items-center justify-center"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Abrir menú"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </nav>

      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-[99] lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/35 backdrop-blur-xs"
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: -16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.2 }}
              className="absolute top-[80px] left-0 right-0 bg-white shadow-[0_18px_50px_rgba(0,0,0,0.12)]"
            >
              <div className="px-4 py-4 flex flex-col gap-1.5">
                {sections.map((item) => (
                  <button
                    key={item.href}
                    type="button"
                    onClick={() => onNavClick(item.href)}
                    className={`text-left py-3 px-3 rounded-xl text-[15px] font-medium transition ${
                      activeHref === item.href
                        ? "bg-[#FE6E3C]/10 text-[#FE6E3C] font-semibold"
                        : "hover:bg-black/5 text-[#151415]"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}

                <div className="h-[1px] bg-[#E5E7EB] my-2" />

                {user ? (
                  <div className="px-3 pb-4">
                    <div className="text-[14px] text-[#151415] mb-3">
                      Hola,{" "}
                      <span className="font-semibold">
                        {user.names} {user.lastNames ?? ""}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full h-[42px] rounded-full border border-black/10 text-[#FE6E3C] font-semibold"
                    >
                      Cerrar sesión
                    </button>
                  </div>
                ) : (
                  <div className="px-3 pb-5 flex flex-col gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        setOpenRegister(true);
                      }}
                      className="w-full h-[42px] rounded-full bg-[#FE6E3C] text-white font-semibold"
                    >
                      Regístrate
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        setOpenLogin(true);
                      }}
                      className="w-full h-[42px] rounded-full border border-[#FE6E3C] text-[#FE6E3C] font-semibold"
                    >
                      Iniciar Sesión
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
