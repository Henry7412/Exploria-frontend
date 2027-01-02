import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import type {
  LandingPackage,
  LandingPackagesResponse,
} from "@/features/packages/types/packages.types";
import type {
  LandingPlan,
  LandingPlansPayload,
} from "@/features/plans/types/plans.types";
import { unwrapApiResponse } from "@/shared/api/httpClient";
import { env } from "@/shared/config/env";

export type LandingCatalogSnapshot = {
  plans: LandingPlan[];
  packages: LandingPackage[];
};

async function fetchServerJson<T>(path: string): Promise<T | undefined> {
  if (!env.apiUrl) return undefined;

  try {
    const response = await fetch(`${env.apiUrl}${path}`, {
      method: "GET",
      headers: { "Accept-Language": "es" },
      signal: AbortSignal.timeout(4000),
    });

    if (!response.ok) return undefined;
    const raw: unknown = await response.json().catch(() => null);
    return unwrapApiResponse<T>(raw).data;
  } catch {
    // Fallback seguro si el backend no está encendido durante el build o ISR.
    return undefined;
  }
}

export async function getCachedLandingCatalog(): Promise<LandingCatalogSnapshot> {
  "use cache";
  cacheLife({ stale: 60, revalidate: 300, expire: 3600 });
  cacheTag("landing-catalog");

  const [plansPayload, packagesPayload] = await Promise.all([
    fetchServerJson<LandingPlansPayload>("/api/v1/landing/plans/available"),
    fetchServerJson<LandingPackagesResponse>("/api/v1/landing/packages/list"),
  ]);

  return {
    plans: Array.isArray(plansPayload?.user) ? plansPayload.user : [],
    packages: Array.isArray(packagesPayload?.items) ? packagesPayload.items : [],
  };
}
