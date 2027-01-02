"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Coins, LogOut, Menu, ShieldCheck, Sparkles, X, Zap } from "lucide-react";
import { useAuth } from "@/features/auth";
import { useCredits } from "@/features/credits";
import { MyRouteNavButton } from "@/features/route-planner";
import { useI18n } from "@/shared/i18n";
import BrandLogo from "@/shared/ui/BrandLogo";
import LanguageSwitcher from "@/shared/ui/LanguageSwitcher";
import { PRICING_TAB_EVENT } from "./PricingSection";

const SECTION_HREFS = ["#destinos", "#gastronomia", "#planes", "#paquetes"] as const;

type Props = {
  setOpenRegister: (open: boolean) => void;
  setOpenLogin: (open: boolean) => void;
  onOpenChat: () => void;
};

function getInitials(names?: string, lastNames?: string): string {
  const first = (names ?? "").trim().split(/\s+/)[0]?.[0] ?? "";
  const second = (lastNames ?? "").trim().split(/\s+/)[0]?.[0] ?? "";
  const combined = `${first}${second}`.toUpperCase();
  return combined || "U";
}

function getFirstName(names: string | undefined, fallback: string): string {
  const first = (names ?? "").trim().split(/\s+/)[0];
  return first || fallback;
}

export default function Navbar({ setOpenRegister, setOpenLogin, onOpenChat }: Props) {
  const { user, isAdmin, logout } = useAuth();
  const { availableCredits, pendingCredits, lastDelta } = useCredits();
  const { messages, format } = useI18n();
  const t = messages.nav;

  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeHref, setActiveHref] = useState<string>("");

  const userMenuRef = useRef<HTMLDivElement | null>(null);

  const sections = useMemo(
    () => [
      { label: t.destinations, href: "#destinos" },
      { label: t.gastronomy, href: "#gastronomia" },
      { label: t.plans, href: "#planes" },
      { label: t.packages, href: "#paquetes" },
    ],
    [t]
  );

  const creditBadgeTone =
    availableCredits === 0
      ? "border-red-200 bg-red-50 text-red-600 hover:bg-red-100"
      : availableCredits !== null && availableCredits <= 5
        ? "border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100"
        : "border-neutral-200/80 bg-neutral-100/80 text-[#151415] hover:bg-neutral-200/70";

  const creditIconTone =
    availableCredits === 0
      ? "text-red-500"
      : availableCredits !== null && availableCredits <= 5
        ? "text-amber-600"
        : "text-amber-500";

  const creditBadgeTitle =
    pendingCredits > 0
      ? format(t.creditsTooltipPending, {
          available: availableCredits ?? 0,
          pending: pendingCredits,
        })
      : format(t.creditsTooltip, { available: availableCredits ?? 0 });

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);

      const scrollPos = window.scrollY + 200;
      let matched = "";
      for (let i = SECTION_HREFS.length - 1; i >= 0; i--) {
        const el = document.querySelector(SECTION_HREFS[i]) as HTMLElement | null;
        if (el && el.offsetTop <= scrollPos) {
          matched = SECTION_HREFS[i];
          break;
        }
      }
      setActiveHref(matched);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!userMenuOpen) return;

    const onPointerDown = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setUserMenuOpen(false);
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [userMenuOpen]);

  const handleLogout = () => {
    setUserMenuOpen(false);
    setMobileOpen(false);
    logout();
  };

  const onNavClick = (href: string) => {
    setMobileOpen(false);
    setUserMenuOpen(false);
    if (href === "#inicio") {
      setActiveHref("");
    } else {
      setActiveHref(href);
    }
    if (href === "#planes" || href === "#paquetes") {
      window.dispatchEvent(
        new CustomEvent(PRICING_TAB_EVENT, {
          detail: href === "#paquetes" ? "packages" : "plans",
        })
      );
      document.querySelector("#planes")?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    const el = document.querySelector(href);
    el?.scrollIntoView({ behavior: "smooth" });
  };

  const initials = getInitials(user?.names, user?.lastNames);
  const firstName = getFirstName(user?.names, t.userFallback);
  const fullName = `${user?.names ?? ""} ${user?.lastNames ?? ""}`.trim();

  return (
    <>
      <nav
        className={`fixed top-0 left-0 w-full h-[76px] z-[110] flex items-center transition-all duration-300 ${
          scrolled
            ? "bg-white/92 backdrop-blur-xl shadow-[0_4px_24px_rgba(0,0,0,0.06)] border-b border-black/5"
            : "bg-white/90 backdrop-blur-md border-b border-black/[0.04]"
        }`}
      >
        <div className="w-full max-w-[1380px] mx-auto flex justify-between items-center px-4 sm:px-6 lg:px-10 xl:px-12 gap-4 sm:gap-6">
          <button
            type="button"
            className="flex items-center gap-2 cursor-pointer shrink-0"
            onClick={() => onNavClick("#inicio")}
            aria-label={t.logoAria}
          >
            <BrandLogo size="md" />
          </button>

          <ul className="hidden lg:flex items-center gap-8 text-[14px] font-medium text-[#151415] list-none">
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
                        : "text-[#151415]/75 hover:text-[#151415]"
                    }`}
                  >
                    {item.label}
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-pill"
                        className="absolute left-0 right-0 -bottom-1 h-[2px] rounded-full bg-[#FE6E3C]"
                      />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="hidden lg:flex items-center gap-2.5 shrink-0">
            <MyRouteNavButton onBeforeOpen={() => setUserMenuOpen(false)} />

            <LanguageSwitcher />

            <span aria-hidden="true" className="h-4 w-px bg-neutral-200 mx-0.5" />

            {user ? (
              <div className="flex items-center gap-2">
                {availableCredits !== null && (
                  <button
                    type="button"
                    onClick={() => onNavClick("#paquetes")}
                    title={creditBadgeTitle}
                    className={`h-[36px] px-3 rounded-full border text-[12.5px] font-semibold flex items-center gap-1.5 transition cursor-pointer ${creditBadgeTone}`}
                  >
                    <Zap className={`w-3.5 h-3.5 shrink-0 ${creditIconTone}`} />
                    <span>{availableCredits}</span>
                    {lastDelta !== null && (
                      <span className="rounded-full bg-black/10 px-1.5 py-0.5 text-[10px] font-bold">
                        {lastDelta}
                      </span>
                    )}
                  </button>
                )}

                <div ref={userMenuRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setUserMenuOpen((prev) => !prev)}
                    aria-expanded={userMenuOpen}
                    aria-haspopup="menu"
                    className="h-[38px] pl-1.5 pr-3 rounded-full border border-neutral-200/90 bg-white hover:bg-neutral-50 flex items-center gap-2 transition cursor-pointer"
                  >
                    <span className="h-6.5 w-6.5 rounded-full bg-[#151415] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                      {initials}
                    </span>
                    <span className="text-[13px] font-semibold text-[#151415] max-w-[110px] truncate">
                      {firstName}
                    </span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-neutral-500 transition-transform duration-200 ${
                        userMenuOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  <AnimatePresence>
                    {userMenuOpen && (
                      <motion.div
                        role="menu"
                        initial={{ opacity: 0, y: 8, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.97 }}
                        transition={{ duration: 0.16, ease: "easeOut" }}
                        className="absolute right-0 mt-2 w-[240px] rounded-2xl border border-black/10 bg-white shadow-[0_18px_45px_rgba(0,0,0,0.14)] overflow-hidden z-[120]"
                      >
                        <div className="px-4 py-3.5 bg-neutral-50/80 border-b border-neutral-100">
                          <div className="flex items-center gap-2.5">
                            <span className="h-9 w-9 rounded-full bg-[#151415] text-white text-[12px] font-bold flex items-center justify-center shrink-0">
                              {initials}
                            </span>
                            <div className="min-w-0">
                              <p className="text-[13.5px] font-semibold text-[#151415] truncate">
                                {fullName}
                              </p>
                              {user.username && (
                                <p className="text-[11.5px] text-neutral-500 truncate">
                                  @{user.username}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="p-2 flex flex-col gap-1">
                          {isAdmin && (
                            <Link
                              href="/admin"
                              role="menuitem"
                              onClick={() => setUserMenuOpen(false)}
                              className="w-full px-3 py-2 rounded-xl hover:bg-[#FE6E3C]/10 text-[#FE6E3C] flex items-center gap-2 text-[13px] font-semibold transition"
                            >
                              <ShieldCheck className="w-4 h-4 shrink-0" />
                              <span>{t.adminPanel}</span>
                            </Link>
                          )}

                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              setUserMenuOpen(false);
                              onOpenChat();
                            }}
                            className="w-full px-3 py-2 rounded-xl hover:bg-neutral-100 flex items-center gap-2 text-[13px] font-medium text-[#151415] transition cursor-pointer"
                          >
                            <Sparkles className="w-4 h-4 text-[#FE6E3C] shrink-0" />
                            <span>{t.openAssistant}</span>
                          </button>

                          {availableCredits !== null && (
                            <button
                              type="button"
                              role="menuitem"
                              onClick={() => onNavClick("#paquetes")}
                              className="w-full px-3 py-2 rounded-xl hover:bg-neutral-100 flex items-center justify-between text-left transition cursor-pointer"
                            >
                              <span className="flex items-center gap-2 text-[13px] font-medium text-[#151415]">
                                <Coins className="w-4 h-4 text-amber-500" />
                                <span>{t.rechargeCredits}</span>
                              </span>
                              <span className="text-[12px] font-semibold text-neutral-600">
                                {availableCredits}
                              </span>
                            </button>
                          )}

                          {pendingCredits > 0 && (
                            <p className="px-3 pb-1 text-[11px] text-neutral-500">
                              {format(t.pendingCredits, { count: pendingCredits })}
                            </p>
                          )}

                          <div className="h-[1px] bg-neutral-100 my-1" />

                          <button
                            type="button"
                            role="menuitem"
                            onClick={handleLogout}
                            className="w-full px-3 py-2 rounded-xl text-red-600 hover:bg-red-50 flex items-center gap-2 text-[13px] font-semibold transition cursor-pointer"
                          >
                            <LogOut className="w-4 h-4" />
                            <span>{t.logout}</span>
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setOpenLogin(true)}
                  className="h-[38px] px-3.5 rounded-full text-[13px] font-semibold text-[#151415]/85 hover:text-[#151415] hover:bg-black/[0.04] transition cursor-pointer"
                >
                  {t.login}
                </button>

                <button
                  type="button"
                  onClick={() => setOpenRegister(true)}
                  className="h-[38px] px-5 flex items-center justify-center bg-[#FE6E3C] text-white text-[13px] font-semibold rounded-full shadow-[0_6px_16px_rgba(254,110,60,0.28)] hover:opacity-95 hover:-translate-y-0.5 transition cursor-pointer"
                >
                  {t.register}
                </button>
              </div>
            )}
          </div>

          <div className="flex lg:hidden items-center gap-1.5">
            <MyRouteNavButton compact onBeforeOpen={() => setMobileOpen(false)} />

            <LanguageSwitcher compact />

            <button
              type="button"
              className="w-9 h-9 rounded-xl hover:bg-black/5 flex items-center justify-center cursor-pointer"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={t.openMenu}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </nav>

      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-[105] lg:hidden">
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
              className="absolute top-[76px] left-0 right-0 bg-white shadow-[0_18px_50px_rgba(0,0,0,0.12)]"
            >
              <div className="px-4 py-4 flex flex-col gap-1">
                {sections.map((item) => (
                  <button
                    key={item.href}
                    type="button"
                    onClick={() => onNavClick(item.href)}
                    className={`text-left py-2.5 px-3 rounded-xl text-[15px] font-medium transition ${
                      activeHref === item.href
                        ? "bg-[#FE6E3C]/10 text-[#FE6E3C] font-semibold"
                        : "hover:bg-black/5 text-[#151415]"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenChat();
                  }}
                  className="text-left py-2.5 px-3 rounded-xl text-[15px] font-semibold text-[#FE6E3C] hover:bg-[#FE6E3C]/10 flex items-center gap-2 transition"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{t.openAssistant}</span>
                </button>

                <div className="h-[1px] bg-[#E5E7EB] my-2" />

                {user ? (
                  <div className="px-3 pb-4">
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="h-9 w-9 rounded-full bg-[#151415] text-white text-[12px] font-bold flex items-center justify-center shrink-0">
                          {initials}
                        </span>
                        <div className="min-w-0">
                          <p className="text-[14px] font-semibold text-[#151415] truncate">
                            {fullName}
                          </p>
                          {user.username && (
                            <p className="text-[12px] text-neutral-500 truncate">
                              @{user.username}
                            </p>
                          )}
                        </div>
                      </div>
                      {availableCredits !== null && (
                        <button
                          type="button"
                          onClick={() => onNavClick("#paquetes")}
                          title={creditBadgeTitle}
                          className={`h-[30px] px-2.5 rounded-full border text-[12px] font-semibold flex items-center gap-1 shrink-0 cursor-pointer ${creditBadgeTone}`}
                        >
                          <Zap className={`w-3 h-3 shrink-0 ${creditIconTone}`} />
                          <span>
                            {availableCredits}{" "}
                            {availableCredits === 1 ? t.creditSingular : t.creditPlural}
                          </span>
                        </button>
                      )}
                    </div>
                    {isAdmin && (
                      <Link
                        href="/admin"
                        onClick={() => setMobileOpen(false)}
                        className="mb-2.5 w-full h-[42px] rounded-full border border-[#FE6E3C]/30 bg-[#FE6E3C]/10 text-[#FE6E3C] font-semibold flex items-center justify-center gap-2"
                      >
                        <ShieldCheck className="w-4 h-4" />
                        <span>{t.adminPanel}</span>
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full h-[42px] rounded-full border border-red-200 bg-red-50/60 text-red-600 font-semibold flex items-center justify-center gap-2"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>{t.logout}</span>
                    </button>
                  </div>
                ) : (
                  <div className="px-3 pb-5 flex flex-col gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        setOpenRegister(true);
                      }}
                      className="w-full h-[42px] rounded-full bg-[#FE6E3C] text-white font-semibold"
                    >
                      {t.register}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        setOpenLogin(true);
                      }}
                      className="w-full h-[42px] rounded-full border border-neutral-300 text-[#151415] font-semibold"
                    >
                      {t.login}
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
