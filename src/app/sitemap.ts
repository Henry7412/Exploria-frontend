import type { MetadataRoute } from "next";
import { DESTINATION_GUIDES, GASTRONOMY_GUIDES } from "@/features/guide/data/guide.catalog";
import { env } from "@/shared/config/env";

const CATALOG_LAST_MODIFIED = "2027-01-02";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = env.siteUrl;

  const destinationUrls: MetadataRoute.Sitemap = DESTINATION_GUIDES.map((dest) => ({
    url: `${baseUrl}/destinos/${dest.slug}`,
    lastModified: CATALOG_LAST_MODIFIED,
    changeFrequency: "weekly",
    priority: 0.85,
    images: [`${baseUrl}${dest.image}`],
  }));

  const gastronomyUrls: MetadataRoute.Sitemap = GASTRONOMY_GUIDES.map((dish) => ({
    url: `${baseUrl}/gastronomia/${dish.slug}`,
    lastModified: CATALOG_LAST_MODIFIED,
    changeFrequency: "weekly",
    priority: 0.8,
    images: [`${baseUrl}${dish.image}`],
  }));

  return [
    {
      url: baseUrl,
      lastModified: CATALOG_LAST_MODIFIED,
      changeFrequency: "daily",
      priority: 1,
    },
    ...destinationUrls,
    ...gastronomyUrls,
  ];
}
