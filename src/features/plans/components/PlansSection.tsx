"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Check, Sparkles } from "lucide-react";
import { useAuth } from "@/features/auth";
import { useCredits } from "@/features/credits";
import { getErrorMessage } from "@/shared/lib/errors";
import { formatPricePEN } from "@/shared/lib/format";
import OrderConfirmationModal, {
  type OrderConfirmationDetails,
} from "@/shared/ui/OrderConfirmationModal";
import { getLandingPlans, requestUserPlan } from "@/features/plans/api/plans.api";
import { planFeatures, planLabel, planStyle } from "@/features/plans/helpers/plans.helpers";
import type { LandingPlan } from "@/features/plans/types/plans.types";
import PlanCardSkeleton from "./PlanCardSkeleton";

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

function PlanCard({
  plan,
  index,
  onChoose,
  loading,
  isCurrent,
  isFree,
  isAuthenticated,
}: {
  plan: UiPlan;
  index: number;
  onChoose: (p: UiPlan) => void;
  loading?: boolean;
  isCurrent?: boolean;
  isFree?: boolean;
  isAuthenticated?: boolean;
}) {
  const isHighlight = !!plan.highlight;

  const headerColor = isHighlight ? "text-white" : "text-[#151415]";
  const subTextColor = isHighlight ? "text-white/85" : "text-neutral-500";
  const featuresColor = isHighlight ? "text-white/95" : "text-[#444444]";

  const isDisabled = Boolean(loading || isCurrent || isFree);
  const buttonLabel = loading
    ? "Procesando..."
    : isCurrent
      ? "Plan actual"
      : isFree
        ? isAuthenticated
          ? "Incluido en tu cuenta"
          : "Incluido al registrarte"
        : "Elegir plan";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ delay: index * 0.08, duration: 0.45 }}
      whileHover={{ y: -6 }}
      className={`
        relative
        ${plan.bg} ${plan.text}
        w-[260px]
        min-h-[290px]
        rounded-[28px]
        px-7 pt-7 pb-8
        shadow-[0_18px_45px_rgba(0,0,0,0.08)]
        border ${isCurrent ? "border-emerald-500 ring-2 ring-emerald-500/20" : isHighlight ? "border-[#FE6E3C]" : "border-black/5"}
        flex flex-col justify-between
      `}
      style={{ color: isHighlight ? "#FFFFFF" : undefined }}
    >
      {isCurrent ? (
        <span className="absolute -top-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-1 rounded-full bg-emerald-600 text-white px-3 py-1 text-[11px] font-bold tracking-wide shadow-md whitespace-nowrap">
          <Check className="w-3 h-3" />
          Tu plan actual
        </span>
      ) : isHighlight ? (
        <span className="absolute -top-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-1 rounded-full bg-[#151415] text-white px-3 py-1 text-[11px] font-bold tracking-wide shadow-md whitespace-nowrap">
          <Sparkles className="w-3 h-3 text-[#FE6E3C]" />
          Más popular
        </span>
      ) : null}

      <div>
        <div className="text-center mb-5">
          <p className={`text-[14px] tracking-wider font-extrabold uppercase ${headerColor}`}>
            {plan.label}
          </p>

          <p className={`text-[12px] mt-1 ${subTextColor}`}>Costo</p>

          <p className={`text-[28px] mt-1 font-extrabold tracking-tight ${headerColor}`}>
            {plan.price}
          </p>
        </div>

        <ul className={`text-[13.5px] leading-[1.5] space-y-2.5 ${featuresColor}`}>
          {plan.features.map((f) => (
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

      <div className="mt-6 flex justify-center">
        <button
          type="button"
          onClick={() => onChoose(plan)}
          disabled={isDisabled}
          className={`
            w-full
            h-[42px]
            rounded-full
            text-[13.5px]
            font-semibold
            transition
            ${
              isDisabled
                ? isHighlight
                  ? "bg-white/25 text-white cursor-default"
                  : "bg-black/10 text-neutral-600 cursor-default"
                : isHighlight
                  ? "bg-white text-[#151415] hover:bg-neutral-100 shadow-sm cursor-pointer"
                  : "bg-[#151415] text-white hover:bg-[#FE6E3C] cursor-pointer"
            }
          `}
        >
          {buttonLabel}
        </button>
      </div>
    </motion.div>
  );
}

export default function PlansSection() {
  const { isAuthenticated } = useAuth();
  const { refreshCredits, plan: currentPlan } = useCredits();
  const [plans, setPlans] = useState<LandingPlan[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [requestingId, setRequestingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderConfirmationDetails | null>(null);

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        setLoading(true);
        const items = await getLandingPlans();
        if (!mounted) return;
        setPlans(items);
      } catch (e: unknown) {
        if (mounted) {
          setError(getErrorMessage(e, "Error cargando planes"));
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  const uiPlans: UiPlan[] = useMemo(() => {
    return plans.map((p) => {
      const style = planStyle(p.name);
      const price = !p.amount || p.amount === 0 ? "Gratis" : formatPricePEN(p.amount);

      return {
        id: p._id,
        label: planLabel(p.name),
        price,
        features: planFeatures(p),
        bg: style.bg,
        text: style.text,
        highlight: style.highlight,
        raw: p,
      };
    });
  }, [plans]);

  const onChoose = async (plan: UiPlan) => {
    setError(null);

    if (!isAuthenticated) {
      setError("Primero inicia sesión para solicitar un plan.");
      return;
    }

    try {
      setRequestingId(plan.id);
      await requestUserPlan({
        plan: plan.id,
        annual: false,
      });

      const readableName =
        plan.raw.name === "PLAN_FREE"
          ? "Plan Gratuito"
          : plan.raw.name === "PLAN_WEEKLY"
            ? "Plan Semanal"
            : plan.raw.name === "PLAN_MONTHLY"
              ? "Plan Mensual"
              : plan.label;

      setConfirmedOrder({
        kind: "plan",
        title: readableName,
        price: plan.price,
        credits: plan.raw.credits,
      });
      void refreshCredits();
    } catch (e: unknown) {
      setError(getErrorMessage(e, "No se pudo solicitar el plan"));
    } finally {
      setRequestingId(null);
    }
  };

  return (
    <section
      id="planes"
      className="w-full bg-white flex justify-center py-20 sm:py-24 scroll-mt-[80px]"
    >
      <div className="max-w-[1100px] w-full px-4 sm:px-6 lg:px-10">
        <div className="text-center mb-12">
          <p className="text-[#FE6E3C] text-[13px] font-bold uppercase tracking-[0.2em] mb-2">
            Nuestros planes
          </p>
          <h2 className="text-[#151415] text-[28px] sm:text-[34px] font-extrabold leading-[1.2]">
            Elige el plan ideal para tu viaje
          </h2>
          <p className="mt-3 text-[14.5px] text-neutral-600 max-w-xl mx-auto">
            Desbloquea consultas por voz, reconocimiento de imágenes y créditos adicionales para
            sacarle el máximo provecho a ExplorIA.
          </p>

          {error && (
            <div className="mt-4 inline-block rounded-xl bg-red-50 border border-red-200 px-4 py-2 text-sm text-red-700">
              {error}
            </div>
          )}
        </div>

        <div className="flex justify-center">
          <div className="flex gap-7 flex-wrap justify-center">
            {loading
              ? Array.from({ length: 3 }).map((_, idx) => <PlanCardSkeleton key={idx} />)
              : uiPlans.map((plan, index) => (
                  <PlanCard
                    key={plan.id}
                    plan={plan}
                    index={index}
                    onChoose={onChoose}
                    loading={requestingId === plan.id}
                    isFree={plan.raw.name === "PLAN_FREE"}
                    isCurrent={isAuthenticated && currentPlan.planName === plan.raw.name}
                    isAuthenticated={isAuthenticated}
                  />
                ))}
          </div>
        </div>
      </div>

      <OrderConfirmationModal
        details={confirmedOrder}
        onClose={() => setConfirmedOrder(null)}
      />
    </section>
  );
}
