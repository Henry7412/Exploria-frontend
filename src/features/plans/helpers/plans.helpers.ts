import type { LandingPlan } from "@/features/plans/types/plans.types";

export function planLabel(planName: string): string {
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

export function planFeatures(plan: LandingPlan): string[] {
  if (plan.name === "PLAN_FREE") {
    return [
      "Incluido al crear tu cuenta",
      "20 créditos de bienvenida",
      "Solo consultas por texto",
    ];
  }

  const period =
    plan.period === "WEEKLY"
      ? `Duración: ${plan.duration} semana(s)`
      : `Duración: ${plan.duration} mes(es)`;

  const channel =
    plan.name === "PLAN_WEEKLY"
      ? "Texto + Modo voz conversacional"
      : "Texto + Voz + Análisis de imágenes";

  return [period, `Incluye ${plan.credits ?? 0} créditos`, channel];
}
