import { Suspense } from "react";
import { LandingView } from "@/features/landing";
import { getCachedLandingCatalog } from "@/features/landing/server/catalog.server";
import { env } from "@/shared/config/env";
import JsonLd from "@/shared/seo/JsonLd";

async function LandingServerShell() {
  const catalog = await getCachedLandingCatalog();
  return (
    <LandingView
      initialPlans={catalog.plans}
      initialPackages={catalog.packages}
    />
  );
}

export default function LandingPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "ExplorIA",
    applicationCategory: "TravelApplication",
    operatingSystem: "Web",
    url: env.siteUrl,
    inLanguage: ["es", "en", "pt", "fr"],
    description:
      "Asistente virtual de turismo inteligente en Lima con itinerarios a medida, guías gastronómicas, texto, voz y análisis de fotos.",
    areaServed: {
      "@type": "City",
      name: "Lima",
      addressCountry: "PE",
    },
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <Suspense fallback={<LandingView />}>
        <LandingServerShell />
      </Suspense>
    </>
  );
}
