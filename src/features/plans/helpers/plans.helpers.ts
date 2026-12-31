import type { LandingPlan } from "@/features/plans/types/plans.types";
import { interpolate, type Messages } from "@/shared/i18n";

export function planLabel(planName: string, messages?: Messages): string {
  if (messages) {
    const names = messages.plans.names as Record<string, string>;
    if (names[planName]) return names[planName];
  }
  if (planName === "PLAN_FREE") return "Plan Gratuito";
  if (planName === "PLAN_WEEKLY") return "Plan Semanal";
  if (planName === "PLAN_MONTHLY") return "Plan Mensual";
  return planName;
}

export function planStyle(planName: string): {
  bg: string;
  text: string;
  highlight?: boolean;
} {
  if (planName === "PLAN_FREE") {
    return { bg: "bg-[#F6F6F6]", text: "text-[#151415]" };
  }
  if (planName === "PLAN_WEEKLY") {
    return { bg: "bg-[#FFE3B8]", text: "text-[#151415]" };
  }
  return { bg: "bg-[#FE6E3C]", text: "text-white", highlight: true };
}

export function planFeatures(plan: LandingPlan, messages: Messages): string[] {
  const f = messages.plans.features;

  if (plan.name === "PLAN_FREE") {
    return [f.freeIncluded, f.freeWelcomeCredits, f.freeTextOnly];
  }

  const period =
    plan.period === "WEEKLY"
      ? interpolate(f.durationWeeks, { count: plan.duration })
      : interpolate(f.durationMonths, { count: plan.duration });

  const channel = plan.name === "PLAN_WEEKLY" ? f.channelWeekly : f.channelMonthly;

  return [period, interpolate(f.includesCredits, { count: plan.credits ?? 0 }), channel];
}
