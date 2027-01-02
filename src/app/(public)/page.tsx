import { Suspense } from "react";
import { LandingView } from "@/features/landing";
import { getCachedLandingCatalog } from "@/features/landing/server/catalog.server";
import { env } from "@/shared/config/env";
import { DEFAULT_LOCALE, MESSAGES } from "@/shared/i18n";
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
  const faqItems = MESSAGES[DEFAULT_LOCALE].faq.items;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: "ExplorIA",
        url: env.siteUrl,
        logo: `${env.siteUrl}/opengraph-image`,
        email: "henryvillegas2000@gmail.com",
        areaServed: {
          "@type": "City",
          name: "Lima",
          addressCountry: "PE",
        },
      },
      {
        "@type": "WebSite",
        name: "ExplorIA",
        url: env.siteUrl,
        inLanguage: ["es-PE", "en", "pt-BR", "fr"],
        potentialAction: {
          "@type": "SearchAction",
          target: `${env.siteUrl}/?prompt={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
      {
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
      },
      {
        "@type": "FAQPage",
        mainEntity: faqItems.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
          },
        })),
      },
    ],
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
