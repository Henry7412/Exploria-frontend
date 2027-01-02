import type { MetadataRoute } from "next";
import { DESTINATION_GUIDES, GASTRONOMY_GUIDES } from "@/features/guide/data/guide.catalog";
import { env } from "@/shared/config/env";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = env.siteUrl;

  const destinationUrls: MetadataRoute.Sitemap = DESTINATION_GUIDES.map((dest) => ({
    url: `${baseUrl}/destinos/${dest.slug}`,
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  const gastronomyUrls: MetadataRoute.Sitemap = GASTRONOMY_GUIDES.map((dish) => ({
    url: `${baseUrl}/gastronomia/${dish.slug}`,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [
    {
      url: baseUrl,
      changeFrequency: "daily",
      priority: 1,
    },
    ...destinationUrls,
    ...gastronomyUrls,
  ];
}
