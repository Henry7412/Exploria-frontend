"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDown,
  ArrowUp,
  Compass,
  Loader2,
  LogIn,
  MapPin,
  Sparkles,
  Trash2,
  UserPlus,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { useAuth } from "@/features/auth";
import { useI18n } from "@/shared/i18n";
import {
  buildMyRoutePrompt,
  useMyRouteStore,
  useRouteItems,
} from "@/features/route-planner/store/useMyRouteStore";

type MyRouteDrawerProps = {
  onAskAssistant?: (prompt: string) => void;
  onOpenLogin?: () => void;
  onOpenRegister?: () => void;
};

export default function MyRouteDrawer({
  onAskAssistant,
  onOpenLogin,
  onOpenRegister,
}: MyRouteDrawerProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated } = useAuth();
  const { locale, messages, format } = useI18n();
  const t = messages.myRoute;

  const items = useRouteItems();
  const loading = useMyRouteStore((state) => state.loading);
  const drawerOpen = useMyRouteStore((state) => state.drawerOpen);
  const closeDrawer = useMyRouteStore((state) => state.closeDrawer);
  const removeItem = useMyRouteStore((state) => state.removeItem);
  const moveItem = useMyRouteStore((state) => state.moveItem);
  const clearRoute = useMyRouteStore((state) => state.clearRoute);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeDrawer();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [drawerOpen, closeDrawer]);

  const handlePlanWithAI = () => {
    const prompt = buildMyRoutePrompt(items, locale);
    closeDrawer();
    if (onAskAssistant) {
      onAskAssistant(prompt);
    } else {
      router.push(`/?prompt=${encodeURIComponent(prompt)}`);
    }
  };

  const handleOpenRegister = () => {
    closeDrawer();
    if (onOpenRegister) {
      onOpenRegister();
      return;
    }
    router.push("/auth/register");
  };

  const handleOpenLogin = () => {
    closeDrawer();
    if (onOpenLogin) {
      onOpenLogin();
      return;
    }
    const nextParam =
      pathname && pathname.startsWith("/") && !pathname.startsWith("/auth")
        ? `?next=${encodeURIComponent(pathname)}`
        : "";
    router.push(`/auth/login${nextParam}`);
  };

  return (
    <AnimatePresence>
      {drawerOpen && (
        <div
          className="fixed inset-0 z-[130] flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={t.drawerTitle}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeDrawer}
            className="absolute inset-0 bg-black/45 backdrop-blur-xs"
          />

          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 360, damping: 34 }}
            className="relative z-10 w-full max-w-[430px] h-full bg-white shadow-[0_24px_70px_rgba(0,0,0,0.28)] flex flex-col"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-neutral-100 flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FE6E3C]">
                  {t.eyebrow}
                </p>
                <h2 className="text-[20px] font-extrabold text-[#151415] leading-tight">
                  {t.drawerTitle}
                </h2>
                {isAuthenticated && (
                  <p className="text-[12.5px] text-neutral-500 mt-0.5">
                    {format(t.stopsCount, { count: items.length })}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={closeDrawer}
                aria-label={t.closeAria}
                className="w-9 h-9 rounded-full bg-neutral-100 hover:bg-neutral-200 text-[#151415] flex items-center justify-center transition cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-5 py-5 space-y-3 chat-scrollbar">
              {!isAuthenticated ? (
                <div className="h-full flex flex-col items-center justify-center text-center px-6 py-12">
                  <div className="w-14 h-14 rounded-2xl bg-[#FE6E3C]/10 text-[#FE6E3C] flex items-center justify-center mb-4">
                    <Sparkles className="w-7 h-7" />
                  </div>
                  <h3 className="text-[18px] font-extrabold text-[#151415] leading-snug">
                    {t.guestTitle}
                  </h3>
                  <p className="mt-2.5 text-[13.5px] text-neutral-600 leading-relaxed">
                    {t.guestSubtitle}
                  </p>

                  <div className="mt-6 w-full flex flex-col gap-2.5">
                    <button
                      type="button"
                      onClick={handleOpenRegister}
                      className="w-full h-[46px] rounded-full bg-[#FE6E3C] text-white text-[14px] font-semibold inline-flex items-center justify-center gap-2 shadow-[0_10px_28px_rgba(254,110,60,0.35)] hover:opacity-95 transition cursor-pointer"
                    >
                      <UserPlus className="w-4 h-4" />
                      <span>{t.createAccountBtn}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleOpenLogin}
                      className="w-full h-[44px] rounded-full border border-neutral-200 bg-white text-[#151415] text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 hover:bg-neutral-50 transition cursor-pointer"
                    >
                      <LogIn className="w-4 h-4" />
                      <span>{t.signInBtn}</span>
                    </button>
                  </div>
                </div>
              ) : loading ? (
                <div className="h-full flex flex-col items-center justify-center text-center px-6 py-12 text-neutral-500 gap-3">
                  <Loader2 className="w-6 h-6 animate-spin text-[#FE6E3C]" />
                  <p className="text-[13.5px] font-medium">{t.loading}</p>
                </div>
              ) : items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center px-6 py-12">
                  <div className="w-14 h-14 rounded-2xl bg-[#FE6E3C]/10 text-[#FE6E3C] flex items-center justify-center mb-4">
                    <Compass className="w-7 h-7" />
                  </div>
                  <h3 className="text-[17px] font-bold text-[#151415]">{t.emptyTitle}</h3>
                  <p className="mt-2 text-[13.5px] text-neutral-600 leading-relaxed">
                    {t.emptySubtitle}
                  </p>
                </div>
              ) : (
                items.map((item, index) => {
                  const detailHref =
                    item.kind === "destination"
                      ? `/destinos/${item.slug}`
                      : `/gastronomia/${item.slug}`;

                  return (
                    <div
                      key={item.id}
                      className="rounded-2xl border border-black/5 bg-neutral-50/70 p-3 flex items-center gap-3"
                    >
                      <span className="w-6 h-6 rounded-full bg-[#151415] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                        {index + 1}
                      </span>

                      <div className="relative w-14 h-14 rounded-xl overflow-hidden shrink-0">
                        <Image
                          src={item.image}
                          alt={item.title}
                          fill
                          className="object-cover"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1 text-[11px] font-semibold text-[#FE6E3C]">
                          {item.kind === "destination" ? (
                            <MapPin className="w-3 h-3 shrink-0" />
                          ) : (
                            <UtensilsCrossed className="w-3 h-3 shrink-0" />
                          )}
                          <span className="truncate">{item.meta}</span>
                        </div>
                        <Link
                          href={detailHref}
                          onClick={closeDrawer}
                          className="block text-[14px] font-bold text-[#151415] hover:text-[#FE6E3C] truncate transition-colors"
                        >
                          {item.title}
                        </Link>
                        <p className="text-[12px] text-neutral-500 truncate">{item.subtitle}</p>
                      </div>

                      <div className="flex flex-col gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => moveItem(item.id, "up")}
                          disabled={index === 0}
                          aria-label={format(t.moveUpAria, { title: item.title })}
                          className="w-7 h-7 rounded-lg bg-white border border-neutral-200 text-neutral-600 hover:text-[#151415] disabled:opacity-35 flex items-center justify-center cursor-pointer disabled:cursor-default"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveItem(item.id, "down")}
                          disabled={index === items.length - 1}
                          aria-label={format(t.moveDownAria, { title: item.title })}
                          className="w-7 h-7 rounded-lg bg-white border border-neutral-200 text-neutral-600 hover:text-[#151415] disabled:opacity-35 flex items-center justify-center cursor-pointer disabled:cursor-default"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        aria-label={format(t.removeAria, { title: item.title })}
                        className="w-8 h-8 rounded-lg text-neutral-400 hover:text-red-600 hover:bg-red-50 flex items-center justify-center transition cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer */}
            {isAuthenticated && !loading && items.length > 0 && (
              <div className="p-5 border-t border-neutral-100 bg-neutral-50/70 space-y-2.5">
                <button
                  type="button"
                  onClick={handlePlanWithAI}
                  className="w-full h-[46px] rounded-full bg-[#FE6E3C] text-white text-[14px] font-semibold inline-flex items-center justify-center gap-2 shadow-[0_10px_28px_rgba(254,110,60,0.35)] hover:opacity-95 transition cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{t.planWithAI}</span>
                </button>

                <button
                  type="button"
                  onClick={clearRoute}
                  className="w-full h-[38px] rounded-full text-[12.5px] font-semibold text-neutral-500 hover:text-red-600 hover:bg-red-50/80 transition cursor-pointer"
                >
                  {t.clearAll}
                </button>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
