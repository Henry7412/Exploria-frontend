import { httpRequest } from "@/shared/api/httpClient";
import type {
  LandingPlan,
  LandingPlansPayload,
  PlanUserRequestPayload,
  PlanUserRequestResponse,
} from "@/features/plans/types/plans.types";

export async function getLandingPlans(): Promise<LandingPlan[]> {
  const { data } = await httpRequest<LandingPlansPayload>("/api/v1/landing/plans/available", {
    method: "GET",
    cache: "no-store",
    errorMessage: "No se pudo obtener los planes",
  });

  return Array.isArray(data?.user) ? data.user : [];
}

export async function requestUserPlan(
  payload: PlanUserRequestPayload
): Promise<PlanUserRequestResponse> {
  const { data } = await httpRequest<PlanUserRequestResponse>("/api/v1/landing/plan/user/request", {
    method: "POST",
    auth: true,
    body: payload,
    errorMessage: "No se pudo solicitar el plan",
  });

  return {
    orderCode: typeof data?.orderCode === "string" ? data.orderCode.trim() : "",
  };
}
