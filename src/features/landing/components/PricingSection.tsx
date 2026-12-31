"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Camera, Check, Coins, CreditCard, MessageSquare, Mic, Sparkles } from "lucide-react";
import { useAuth } from "@/features/auth";
import { useCredits } from "@/features/credits";
import { getLandingPackages, requestCreditsByPackage } from "@/features/packages/api/packages.api";
import PackageCardSkeleton from "@/features/packages/components/PackageCardSkeleton";
import {
  packageFeatures,
  packageLabel,
  packageStyle,
} from "@/features/packages/helpers/packages.helpers";
import type { LandingPackage } from "@/features/packages/types/packages.types";
import { getLandingPlans, requestUserPlan } from "@/features/plans/api/plans.api";
import PlanCardSkeleton from "@/features/plans/components/PlanCardSkeleton";
import { planFeatures, planLabel, planStyle } from "@/features/plans/helpers/plans.helpers";
import type { LandingPlan } from "@/features/plans/types/plans.types";
import { useI18n } from "@/shared/i18n";
import { getErrorMessage } from "@/shared/lib/errors";
import { formatPricePEN } from "@/shared/lib/format";
import OrderConfirmationModal, {
  type OrderConfirmationDetails,
} from "@/shared/ui/OrderConfirmationModal";

export type PricingTab = "plans" | "packages";
export const PRICING_TAB_EVENT = "exploria:pricing-tab";

type UiPlan = {
  id: string;
  label: string;
  price: string;
  features: string[];
  bg: string;
  text: string;
  highlight?: boolean;
  raw: LandingPlan;
};

type UiPackage = {
  id: string;
  label: string;
  price: string;
  features: string[];
  bg: string;
  text: string;
  highlight?: boolean;
  raw: LandingPackage;
};

type PricingSectionProps = {
  initialPlans?: LandingPlan[];
  initialPackages?: LandingPackage[];
};

export default function PricingSection({
  initialPlans,
  initialPackages,
}: PricingSectionProps) {
  const { isAuthenticated } = useAuth();
  const { refreshCredits, plan: currentPlan } = useCredits();
  const { messages, format } = useI18n();
  const tPricing = messages.pricing;
  const tPlans = messages.plans;
  const tPackages = messages.packages;

  const hasInitialPlans = Array.isArray(initialPlans) && initialPlans.length > 0;
  const hasInitialPackages = Array.isArray(initialPackages) && initialPackages.length > 0;

  const [activeTab, setActiveTab] = useState<PricingTab>("plans");
  const [plans, setPlans] = useState<LandingPlan[]>(hasInitialPlans ? initialPlans : []);
  const [packages, setPackages] = useState<LandingPackage[]>(
    hasInitialPackages ? initialPackages : []
  );
  const [loadingPlans, setLoadingPlans] = useState(!hasInitialPlans);
  const [loadingPackages, setLoadingPackages] = useState(!hasInitialPackages);
  const [requestingId, setRequestingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderConfirmationDetails | null>(null);

  useEffect(() => {
    const onSwitchTab = (e: Event) => {
      const detail = (e as CustomEvent<PricingTab>).detail;
      if (detail === "plans" || detail === "packages") {
        setActiveTab(detail);
        setError(null);
      }
    };

    window.addEventListener(PRICING_TAB_EVENT, onSwitchTab);
    return () => window.removeEventListener(PRICING_TAB_EVENT, onSwitchTab);
  }, []);

  useEffect(() => {
    let mounted = true;

    if (!hasInitialPlans) {
      (async () => {
        try {
          setLoadingPlans(true);
          const items = await getLandingPlans();
          if (mounted) setPlans(items);
        } catch (e: unknown) {
          if (mounted) setError(getErrorMessage(e, tPlans.loadError));
        } finally {
          if (mounted) setLoadingPlans(false);
        }
      })();
    }

    if (!hasInitialPackages) {
      (async () => {
        try {
          setLoadingPackages(true);
          const res = await getLandingPackages();
          if (mounted) setPackages(res?.items ?? []);
        } catch (e: unknown) {
          if (mounted) setError(getErrorMessage(e, tPackages.loadError));
        } finally {
          if (mounted) setLoadingPackages(false);
        }
      })();
    }

    return () => {
      mounted = false;
    };
  }, [hasInitialPlans, hasInitialPackages, tPlans.loadError, tPackages.loadError]);

  const uiPlans: UiPlan[] = useMemo(
    () =>
      plans.map((p) => {
        const style = planStyle(p.name);
        const price = !p.amount || p.amount === 0 ? tPlans.freePrice : formatPricePEN(p.amount);
        return {
          id: p._id,
          label: planLabel(p.name, messages),
          price,
          features: planFeatures(p, messages),
          bg: style.bg,
          text: style.text,
          highlight: style.highlight,
          raw: p,
        };
      }),
    [plans, messages, tPlans.freePrice]
  );

  const uiPackages: UiPackage[] = useMemo(
    () =>
      packages.map((p) => {
        const style = packageStyle(p.name);
        const price = !p.amount || p.amount === 0 ? tPackages.freePrice : formatPricePEN(p.amount);
        return {
          id: p._id,
          label: packageLabel(p.name),
          price,
          features: packageFeatures(p, messages),
          bg: style.bg,
          text: style.text,
          highlight: style.highlight,
          raw: p,
        };
      }),
    [packages, messages, tPackages.freePrice]
  );

  const handleChoosePlan = async (plan: UiPlan) => {
    setError(null);
    if (!isAuthenticated) {
      setError(tPlans.loginRequired);
      return;
    }

    try {
      setRequestingId(plan.id);
      await requestUserPlan({ plan: plan.id, annual: false });
      setConfirmedOrder({
        kind: "plan",
        title: planLabel(plan.raw.name, messages),
        price: plan.price,
        credits: plan.raw.credits,
      });
      void refreshCredits();
    } catch (e: unknown) {
      setError(getErrorMessage(e, tPlans.requestError));
    } finally {
      setRequestingId(null);
    }
  };

  const handleChoosePackage = async (pack: UiPackage) => {
    setError(null);
    if (!isAuthenticated) {
      setError(tPackages.loginRequired);
      return;
    }

    try {
      setRequestingId(pack.id);
      await requestCreditsByPackage({ package: pack.id });
      const cleanName = pack.label
        .replace(/[_-]+/g, " ")
        .trim()
        .toLowerCase()
        .replace(/\b\w/g, (ch) => ch.toUpperCase());

      setConfirmedOrder({
        kind: "package",
        title: format(tPackages.packageTitlePrefix, { name: cleanName }),
        price: pack.price,
        credits: pack.raw.credits,
      });
      void refreshCredits();
    } catch (e: unknown) {
      setError(getErrorMessage(e, tPackages.requestError));
    } finally {
      setRequestingId(null);
    }
  };

  return (
    <section
      id="planes"
      className="w-full bg-[#FAF9F7] flex justify-center py-16 sm:py-24 scroll-mt-[76px]"
    >
      {/* Ancla auxiliar para enlaces directos a #paquetes */}
      <span id="paquetes" className="scroll-mt-[76px]" aria-hidden="true" />

      <div className="max-w-[1380px] w-full px-4 sm:px-6 lg:px-10 xl:px-12">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-[#FE6E3C] text-[13px] font-bold uppercase tracking-[0.2em] mb-2">
            {tPricing.eyebrow}
          </p>
          <h2 className="text-[#151415] text-[28px] sm:text-[38px] font-extrabold leading-[1.16] tracking-tight">
            {tPricing.title}
          </h2>
          <p className="mt-3 text-[15px] text-neutral-600 leading-relaxed">{tPricing.subtitle}</p>

          {/* Switch animado Suscripciones | Paquetes de créditos */}
          <div className="mt-7 inline-flex max-w-full items-center rounded-full border border-neutral-200 bg-white p-1 sm:p-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.04)]">
            {(
              [
                { key: "plans", label: tPricing.tabPlans, Icon: CreditCard },
                { key: "packages", label: tPricing.tabPackages, Icon: Coins },
              ] as const
            ).map(({ key, label, Icon }) => {
              const isSelected = activeTab === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setActiveTab(key);
                    setError(null);
                  }}
                  className={`relative h-[38px] sm:h-[40px] px-3.5 sm:px-5 rounded-full text-[12.5px] sm:text-[13.5px] font-semibold inline-flex items-center gap-1.5 sm:gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                    isSelected ? "text-white" : "text-neutral-600 hover:text-[#151415]"
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="pricing-tab-pill"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-[#151415]"
                    />
                  )}
                  <Icon className={`relative z-10 w-4 h-4 ${isSelected ? "text-[#FE6E3C]" : ""}`} />
                  <span className="relative z-10">{label}</span>
                </button>
              );
            })}
          </div>

          {/* Leyenda clara de rendimiento de créditos */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[12.5px] text-neutral-600">
            <span className="font-semibold text-neutral-500">{tPricing.ratesLabel}</span>
            <span className="inline-flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5 text-[#FE6E3C]" />
              <span>{tPricing.rateText}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Mic className="w-3.5 h-3.5 text-[#FE6E3C]" />
              <span>{tPricing.rateVoice}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Camera className="w-3.5 h-3.5 text-[#FE6E3C]" />
              <span>{tPricing.ratePhoto}</span>
            </span>
          </div>

          {error && (
            <div className="mt-5 inline-block rounded-xl bg-red-50 border border-red-200 px-4 py-2 text-sm text-red-700">
              {error}
            </div>
          )}
        </div>

        <AnimatePresence mode="wait">
          {activeTab === "plans" ? (
            <motion.div
              key="plans-grid"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-[1160px] mx-auto"
            >
              {loadingPlans
                ? Array.from({ length: 3 }).map((_, idx) => (
                    <div key={idx} className="flex justify-center">
                      <PlanCardSkeleton />
                    </div>
                  ))
                : uiPlans.map((plan) => {
                    const isHighlight = Boolean(plan.highlight);
                    const isFree = plan.raw.name === "PLAN_FREE";
                    const isCurrent = isAuthenticated && currentPlan.planName === plan.raw.name;
                    const isLoading = requestingId === plan.id;
                    const isDisabled = Boolean(isLoading || isCurrent || isFree);

                    const headerColor = isHighlight ? "text-white" : "text-[#151415]";
                    const subTextColor = isHighlight ? "text-white/85" : "text-neutral-500";
                    const featuresColor = isHighlight ? "text-white/95" : "text-[#444444]";

                    const buttonLabel = isLoading
                      ? tPlans.processing
                      : isCurrent
                        ? tPlans.currentPlanBtn
                        : isFree
                          ? isAuthenticated
                            ? tPlans.includedAccount
                            : tPlans.includedSignup
                          : tPlans.choosePlan;

                    return (
                      <motion.div
                        key={plan.id}
                        whileHover={{ y: -5 }}
                        className={`relative ${plan.bg} ${plan.text} rounded-[28px] px-7 pt-8 pb-8 shadow-[0_18px_45px_rgba(0,0,0,0.07)] border flex flex-col justify-between min-h-[320px] ${
                          isCurrent
                            ? "border-emerald-500 ring-2 ring-emerald-500/20"
                            : isHighlight
                              ? "border-[#FE6E3C]"
                              : "border-black/5 bg-white"
                        }`}
                        style={{ color: isHighlight ? "#FFFFFF" : undefined }}
                      >
                        {isCurrent ? (
                          <span className="absolute -top-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-1 rounded-full bg-emerald-600 text-white px-3.5 py-1 text-[11px] font-bold tracking-wide shadow-md whitespace-nowrap">
                            <Check className="w-3 h-3" />
                            {tPlans.yourCurrentPlan}
                          </span>
                        ) : isHighlight ? (
                          <span className="absolute -top-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-1 rounded-full bg-[#151415] text-white px-3.5 py-1 text-[11px] font-bold tracking-wide shadow-md whitespace-nowrap">
                            <Sparkles className="w-3 h-3 text-[#FE6E3C]" />
                            {tPlans.mostPopular}
                          </span>
                        ) : null}

                        <div>
                          <div className="text-center mb-6">
                            <p
                              className={`text-[13.5px] tracking-wider font-extrabold uppercase ${headerColor}`}
                            >
                              {plan.label}
                            </p>
                            <p className={`text-[12px] mt-1 ${subTextColor}`}>{tPlans.costLabel}</p>
                            <p
                              className={`text-[32px] mt-1 font-extrabold tracking-tight ${headerColor}`}
                            >
                              {plan.price}
                            </p>
                          </div>

                          <ul className={`text-[14px] leading-[1.55] space-y-3 ${featuresColor}`}>
                            {plan.features.map((f) => (
                              <li key={f} className="flex items-start gap-2.5">
                                <Check
                                  className={`w-4 h-4 mt-0.5 shrink-0 ${
                                    isHighlight ? "text-white" : "text-[#FE6E3C]"
                                  }`}
                                />
                                <span>{f}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="mt-7">
                          <button
                            type="button"
                            onClick={() => void handleChoosePlan(plan)}
                            disabled={isDisabled}
                            className={`w-full h-[44px] rounded-full text-[13.5px] font-semibold transition ${
                              isDisabled
                                ? isHighlight
                                  ? "bg-white/25 text-white cursor-default"
                                  : "bg-black/10 text-neutral-600 cursor-default"
                                : isHighlight
                                  ? "bg-white text-[#151415] hover:bg-neutral-100 shadow-sm cursor-pointer"
                                  : "bg-[#151415] text-white hover:bg-[#FE6E3C] cursor-pointer"
                            }`}
                          >
                            {buttonLabel}
                          </button>
                        </div>
                      </motion.div>
                    );
                  })}
            </motion.div>
          ) : (
            <motion.div
              key="packages-grid"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
            >
              {loadingPackages
                ? Array.from({ length: 4 }).map((_, idx) => (
                    <div key={idx} className="flex justify-center">
                      <PackageCardSkeleton />
                    </div>
                  ))
                : uiPackages.map((pack) => {
                    const isHighlight = Boolean(pack.highlight);
                    const isLoading = requestingId === pack.id;
                    const headerColor = isHighlight ? "text-white" : "text-[#151415]";
                    const subTextColor = isHighlight ? "text-white/85" : "text-neutral-500";
                    const featuresColor = isHighlight ? "text-white/95" : "text-[#444444]";

                    return (
                      <motion.div
                        key={pack.id}
                        whileHover={{ y: -5 }}
                        className={`relative ${pack.bg} ${pack.text} rounded-[28px] px-6 pt-7 pb-7 shadow-[0_18px_45px_rgba(0,0,0,0.07)] border flex flex-col justify-between min-h-[295px] ${
                          isHighlight ? "border-[#FE6E3C]" : "border-black/5 bg-white"
                        }`}
                        style={{ color: isHighlight ? "#FFFFFF" : undefined }}
                      >
                        {isHighlight && (
                          <span className="absolute -top-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-1 rounded-full bg-[#151415] text-white px-3 py-1 text-[11px] font-bold tracking-wide shadow-md whitespace-nowrap">
                            <Sparkles className="w-3 h-3 text-[#FE6E3C]" />
                            {tPackages.bestValue}
                          </span>
                        )}

                        <div>
                          <div className="text-center mb-5">
                            <p
                              className={`text-[13.5px] tracking-wider font-extrabold uppercase ${headerColor}`}
                            >
                              {pack.label}
                            </p>
                            <p className={`text-[12px] mt-1 ${subTextColor}`}>
                              {tPackages.costLabel}
                            </p>
                            <p
                              className={`text-[28px] mt-1 font-extrabold tracking-tight ${headerColor}`}
                            >
                              {pack.price}
                            </p>
                          </div>

                          <ul
                            className={`text-[13.5px] leading-[1.55] space-y-2.5 ${featuresColor}`}
                          >
                            {pack.features.map((f) => (
                              <li key={f} className="flex items-start gap-2">
                                <Check
                                  className={`w-4 h-4 mt-0.5 shrink-0 ${
                                    isHighlight ? "text-white" : "text-[#FE6E3C]"
                                  }`}
                                />
                                <span>{f}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="mt-6">
                          <button
                            type="button"
                            onClick={() => void handleChoosePackage(pack)}
                            disabled={isLoading}
                            className={`w-full h-[42px] rounded-full text-[13px] font-semibold transition cursor-pointer ${
                              isHighlight
                                ? "bg-white text-[#151415] hover:bg-neutral-100 shadow-sm"
                                : "bg-[#151415] text-white hover:bg-[#FE6E3C]"
                            } ${isLoading ? "opacity-60 cursor-not-allowed" : ""}`}
                          >
                            {isLoading ? tPackages.processing : tPackages.choosePackage}
                          </button>
                        </div>
                      </motion.div>
                    );
                  })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <OrderConfirmationModal
        details={confirmedOrder}
        onClose={() => setConfirmedOrder(null)}
      />
    </section>
  );
}
