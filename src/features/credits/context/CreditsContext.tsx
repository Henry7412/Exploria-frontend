"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useAuth } from "@/features/auth";
import {
  getCreditsBalance,
  getMyPlanCapabilities,
  type CreditCosts,
  type UserPlanCapabilities,
} from "@/features/credits/api/credits.api";

const DEFAULT_COSTS: CreditCosts = {
  CHAT_SIMPLE: 1,
  AUDIO: 2,
  IMAGE_ONLY: 2,
  IMAGE_WITH_TEXT: 3,
  SPECIFIC_QUERY: 3,
  FILE_UPLOAD: 2,
  PERSONALIZED_RECOMMENDATIONS: 10,
};

const DEFAULT_PLAN: UserPlanCapabilities = {
  planName: "PLAN_FREE",
  planLabel: "Plan Gratuito",
  canUseText: true,
  canUseVoice: false,
  canUseImages: false,
  expiresAt: null,
};

type CreditsContextValue = {
  availableCredits: number | null;
  pendingCredits: number;
  costs: CreditCosts;
  plan: UserPlanCapabilities;
  loading: boolean;
  lastDelta: number | null;
  refreshCredits: () => Promise<void>;
  applyRemainingCredits: (remainingCredits: number, charged?: number) => void;
};

const CreditsContext = createContext<CreditsContextValue | null>(null);

export function CreditsProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated, token, user } = useAuth();
  const userKey = isAuthenticated
    ? `${user?.username ?? ""}|${user?.names ?? ""}|${user?.lastNames ?? ""}`
    : "";

  const [availableCredits, setAvailableCredits] = useState<number | null>(null);
  const [pendingCredits, setPendingCredits] = useState(0);
  const [costs, setCosts] = useState<CreditCosts>(DEFAULT_COSTS);
  const [plan, setPlan] = useState<UserPlanCapabilities>(DEFAULT_PLAN);
  const [loading, setLoading] = useState(false);
  const [lastDelta, setLastDelta] = useState<number | null>(null);

  const deltaTimerRef = useRef<number | null>(null);

  const showDelta = useCallback((delta: number) => {
    if (delta === 0) return;
    setLastDelta(delta);
    if (deltaTimerRef.current !== null) {
      window.clearTimeout(deltaTimerRef.current);
    }
    deltaTimerRef.current = window.setTimeout(() => {
      setLastDelta(null);
      deltaTimerRef.current = null;
    }, 2200);
  }, []);

  useEffect(() => {
    return () => {
      if (deltaTimerRef.current !== null) {
        window.clearTimeout(deltaTimerRef.current);
      }
    };
  }, []);

  const refreshCredits = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      setLoading(true);
      const [balanceData, planData] = await Promise.all([
        getCreditsBalance().catch(() => undefined),
        getMyPlanCapabilities().catch(() => undefined),
      ]);
      if (balanceData) {
        setAvailableCredits(balanceData.availableCredits);
        setPendingCredits(balanceData.pendingCredits);
        if (balanceData.costs) setCosts(balanceData.costs);
      }
      if (planData) {
        setPlan(planData);
      }
    } catch {
      // Silencioso para no interrumpir la navegación si falla momentáneamente.
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated) {
      setAvailableCredits(null);
      setPendingCredits(0);
      setPlan(DEFAULT_PLAN);
      setLastDelta(null);
      setLoading(false);
      return;
    }

    let active = true;
    // Limpia inmediatamente cualquier dato de una cuenta previa antes de hidratar la actual.
    setAvailableCredits(null);
    setPendingCredits(0);
    setPlan(DEFAULT_PLAN);
    setLastDelta(null);

    const load = async () => {
      try {
        setLoading(true);
        const [balanceData, planData] = await Promise.all([
          getCreditsBalance().catch(() => undefined),
          getMyPlanCapabilities().catch(() => undefined),
        ]);
        if (!active) return;
        if (balanceData) {
          setAvailableCredits(balanceData.availableCredits);
          setPendingCredits(balanceData.pendingCredits);
          if (balanceData.costs) setCosts(balanceData.costs);
        }
        if (planData) {
          setPlan(planData);
        }
      } catch {
        // Silencioso
      } finally {
        if (active) setLoading(false);
      }
    };

    void load();

    const onFocus = () => void load();
    const onVisibility = () => {
      if (document.visibilityState === "visible") void load();
    };

    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      active = false;
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [isAuthenticated, token, userKey]);

  const applyRemainingCredits = useCallback(
    (remainingCredits: number, charged?: number) => {
      setAvailableCredits((prev) => {
        const computedDelta =
          typeof charged === "number" && charged > 0
            ? -charged
            : prev !== null
              ? remainingCredits - prev
              : 0;
        if (computedDelta !== 0) showDelta(computedDelta);
        return remainingCredits;
      });
    },
    [showDelta]
  );

  const value = useMemo<CreditsContextValue>(
    () => ({
      availableCredits: isAuthenticated ? availableCredits : null,
      pendingCredits: isAuthenticated ? pendingCredits : 0,
      costs,
      plan: isAuthenticated ? plan : DEFAULT_PLAN,
      loading: isAuthenticated ? loading : false,
      lastDelta: isAuthenticated ? lastDelta : null,
      refreshCredits,
      applyRemainingCredits,
    }),
    [
      isAuthenticated,
      availableCredits,
      pendingCredits,
      costs,
      plan,
      loading,
      lastDelta,
      refreshCredits,
      applyRemainingCredits,
    ]
  );

  return <CreditsContext.Provider value={value}>{children}</CreditsContext.Provider>;
}

export function useCredits(): CreditsContextValue {
  const ctx = useContext(CreditsContext);
  if (!ctx) {
    throw new Error("useCredits debe utilizarse dentro de un CreditsProvider.");
  }
  return ctx;
}
