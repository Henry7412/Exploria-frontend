"use client";

import { useSyncExternalStore } from "react";
import { Bookmark } from "lucide-react";
import { useAuth } from "@/features/auth";
import { useI18n } from "@/shared/i18n";
import {
  useMyRouteStore,
  useRouteCount,
} from "@/features/route-planner/store/useMyRouteStore";
import MyRouteDrawer from "./MyRouteDrawer";

const subscribeNoop = () => () => {};
function useIsClient(): boolean {
  return useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );
}

type MyRouteNavButtonProps = {
  dark?: boolean;
  compact?: boolean;
  withDrawer?: boolean;
  onBeforeOpen?: () => void;
};

export default function MyRouteNavButton({
  dark = false,
  compact = false,
  withDrawer = false,
  onBeforeOpen,
}: MyRouteNavButtonProps) {
  const isClient = useIsClient();
  const { isAuthenticated } = useAuth();
  const countInStore = useRouteCount();
  const openDrawer = useMyRouteStore((state) => state.openDrawer);
  const { messages } = useI18n();
  const t = messages.myRoute;

  const count = isClient && isAuthenticated ? countInStore : 0;

  return (
    <>
      <button
        type="button"
        onClick={() => {
          onBeforeOpen?.();
          openDrawer();
        }}
        aria-label={t.navButton}
        className={`relative h-[36px] ${
          compact ? "px-2.5" : "px-3.5"
        } rounded-full border text-[12.5px] font-semibold inline-flex items-center gap-1.5 transition cursor-pointer ${
          dark
            ? "border-white/15 bg-white/10 text-white hover:bg-white/20"
            : "border-neutral-200/90 bg-white hover:bg-neutral-50 text-[#151415]"
        }`}
      >
        <Bookmark
          className={`w-3.5 h-3.5 ${count > 0 ? "text-[#FE6E3C] fill-[#FE6E3C]" : ""}`}
        />
        {!compact && <span>{t.navButton}</span>}
        {count > 0 && (
          <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-[#FE6E3C] text-white text-[10.5px] font-bold inline-flex items-center justify-center">
            {count}
          </span>
        )}
      </button>

      {withDrawer && <MyRouteDrawer />}
    </>
  );
}
