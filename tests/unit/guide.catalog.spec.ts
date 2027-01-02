import { describe, expect, it } from "vitest";
import {
  DESTINATION_GUIDES,
  GASTRONOMY_GUIDES,
  getDestinationBySlug,
  getDestinationSlugById,
  getGastronomyBySlug,
  getGastronomySlugById,
} from "@/features/guide/data/guide.catalog";

describe("guide.catalog", () => {
  it("mantiene slugs únicos para todos los destinos y platos", () => {
    const destSlugs = DESTINATION_GUIDES.map((d) => d.slug);
    const dishSlugs = GASTRONOMY_GUIDES.map((g) => g.slug);

    expect(new Set(destSlugs).size).toBe(destSlugs.length);
    expect(new Set(dishSlugs).size).toBe(dishSlugs.length);
    expect(DESTINATION_GUIDES).toHaveLength(6);
    expect(GASTRONOMY_GUIDES).toHaveLength(4);

    for (const dest of DESTINATION_GUIDES) {
      expect(dest.seoKeywords.length).toBeGreaterThanOrEqual(4);
    }
    for (const dish of GASTRONOMY_GUIDES) {
      expect(dish.seoKeywords.length).toBeGreaterThanOrEqual(4);
    }
  });

  it("resuelve correctamente destinos por slug e id", () => {
    const slug = getDestinationSlugById("puente");
    expect(slug).toBe("puente-de-los-suspiros");

    const guide = getDestinationBySlug(slug);
    expect(guide?.title).toBe("Puente de los Suspiros");
    expect(guide?.district).toBe("Barranco");
    expect(getDestinationBySlug("destino-inexistente")).toBeUndefined();
  });

  it("resuelve correctamente platos gastronómicos por slug e id", () => {
    const slug = getGastronomySlugById("ceviche");
    expect(slug).toBe("ceviche-limeno");

    const dish = getGastronomyBySlug(slug);
    expect(dish?.title).toBe("Ceviche Limeño");
    expect(getGastronomyBySlug("plato-inexistente")).toBeUndefined();
  });
});
