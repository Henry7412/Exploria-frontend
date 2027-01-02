"use client";

import { useSyncExternalStore } from "react";
import { Heart } from "lucide-react";
import { useAuth } from "@/features/auth";
import { useI18n } from "@/shared/i18n";
import { useToast } from "@/shared/ui/ToastProvider";
import {
  useIsSavedInRoute,
  useMyRouteStore,
  type NewSavedRouteItem,
} from "@/features/route-planner/store/useMyRouteStore";

const subscribeNoop = () => () => {};
function useIsClient(): boolean {
  return useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );
}

type SaveToRouteButtonProps = {
  item: NewSavedRouteItem;
  variant?: "card" | "pill" | "dark-pill";
  className?: string;
};

export default function SaveToRouteButton({
  item,
  variant = "card",
  className = "",
}: SaveToRouteButtonProps) {
  const isClient = useIsClient();
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const savedInStore = useIsSavedInRoute(item.id);
  const toggleItem = useMyRouteStore((state) => state.toggleItem);
  const openDrawer = useMyRouteStore((state) => state.openDrawer);
  const { messages, format } = useI18n();
  const t = messages.myRoute;

  const isSaved = isClient && isAuthenticated && savedInStore;
  const ariaLabel = isSaved
    ? format(t.removeAria, { title: item.title })
    : format(t.saveAria, { title: item.title });

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    e.preventDefault();

    if (!isAuthenticated) {
      showToast({
        title: t.guestToastTitle,
        description: t.guestToastDesc,
        tone: "info",
      });
      openDrawer();
      return;
    }

    toggleItem(item);
  };

  if (variant === "card") {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-pressed={isSaved}
        aria-label={ariaLabel}
        title={isSaved ? t.savedLabel : t.saveLabel}
        className={`w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-md border transition cursor-pointer ${
          isSaved
            ? "bg-[#FE6E3C] border-[#FE6E3C] text-white shadow-[0_6px_18px_rgba(254,110,60,0.45)]"
            : "bg-black/45 border-white/20 text-white hover:bg-black/65"
        } ${className}`}
      >
        <Heart className={`w-4 h-4 ${isSaved ? "fill-white" : ""}`} />
      </button>
    );
  }

  const pillColors =
    variant === "dark-pill"
      ? isSaved
        ? "bg-[#FE6E3C] text-white border-[#FE6E3C]"
        : "bg-white/10 text-white border-white/20 hover:bg-white/20"
      : isSaved
        ? "bg-[#FE6E3C] text-white border-[#FE6E3C]"
        : "bg-white text-[#151415] border-neutral-200 hover:border-[#FE6E3C] hover:text-[#FE6E3C]";

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={isSaved}
      aria-label={ariaLabel}
      className={`h-[44px] px-5 rounded-full border text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 transition cursor-pointer ${pillColors} ${className}`}
    >
      <Heart className={`w-4 h-4 ${isSaved ? "fill-current" : ""}`} />
      <span>{isSaved ? t.savedLabel : t.saveLabel}</span>
    </button>
  );
}
