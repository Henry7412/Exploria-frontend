import { httpRequest } from "@/shared/api/httpClient";

export type CreditCosts = {
  CHAT_SIMPLE: number;
  AUDIO: number;
  IMAGE_ONLY: number;
  IMAGE_WITH_TEXT: number;
  SPECIFIC_QUERY: number;
  FILE_UPLOAD: number;
  PERSONALIZED_RECOMMENDATIONS: number;
};

export type CreditsBalanceResponse = {
  availableCredits: number;
  pendingCredits: number;
  costs: CreditCosts;
};

export type EffectivePlanName = "PLAN_FREE" | "PLAN_WEEKLY" | "PLAN_MONTHLY";

export type UserPlanCapabilities = {
  planName: EffectivePlanName;
  planLabel: string;
  canUseText: boolean;
  canUseVoice: boolean;
  canUseImages: boolean;
  expiresAt: string | null;
};

export async function getCreditsBalance(): Promise<CreditsBalanceResponse | undefined> {
  const { data } = await httpRequest<CreditsBalanceResponse>("/api/v1/landing/credits/balance", {
    method: "GET",
    auth: true,
    cache: "no-store",
    errorMessage: "No se pudo consultar tus créditos disponibles.",
  });

  return data;
}

export async function getMyPlanCapabilities(): Promise<UserPlanCapabilities | undefined> {
  const { data } = await httpRequest<UserPlanCapabilities>("/api/v1/landing/plan/me", {
    method: "GET",
    auth: true,
    cache: "no-store",
    errorMessage: "No se pudo consultar tu plan actual.",
  });

  return data;
}
