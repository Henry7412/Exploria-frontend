import { httpRequest } from "@/shared/api/httpClient";
import type {
  CreditsRequestPayload,
  CreditsRequestResponse,
  LandingPackagesResponse,
} from "@/features/packages/types/packages.types";

export async function getLandingPackages(): Promise<LandingPackagesResponse> {
  const { data } = await httpRequest<LandingPackagesResponse>("/api/v1/landing/packages/list", {
    method: "GET",
    cache: "no-store",
    errorMessage: "No se pudo obtener los paquetes",
  });

  if (data && Array.isArray(data.items)) {
    return data;
  }

  return { items: [] };
}

export async function requestCreditsByPackage(
  payload: CreditsRequestPayload
): Promise<CreditsRequestResponse> {
  const { data } = await httpRequest<CreditsRequestResponse>("/api/v1/landing/credits/request", {
    method: "POST",
    auth: true,
    body: payload,
    errorMessage: "No se pudo solicitar el paquete",
  });

  return {
    orderCode: typeof data?.orderCode === "string" ? data.orderCode : "",
  };
}
