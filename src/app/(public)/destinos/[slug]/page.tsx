import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Compass,
  MapPin,
  Sparkles,
  Sun,
  Wallet,
} from "lucide-react";
import GuideHeader from "@/features/guide/components/GuideHeader";
import TravelerTipForm from "@/features/guide/components/TravelerTipForm";
import TravelerTipsList, {
  TravelerTipsSkeleton,
} from "@/features/guide/components/TravelerTipsList";
import {
  DESTINATION_GUIDES,
  getDestinationBySlug,
} from "@/features/guide/data/guide.catalog";
import { SaveToRouteButton } from "@/features/route-planner";
import { env } from "@/shared/config/env";
import JsonLd from "@/shared/seo/JsonLd";

type DestinationPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return DESTINATION_GUIDES.map((dest) => ({ slug: dest.slug }));
}

export async function generateMetadata({
  params,
}: DestinationPageProps): Promise<Metadata> {
  const { slug } = await params;
  const dest = getDestinationBySlug(slug);
  if (!dest) {
    return { title: "Destino no encontrado" };
  }

  return {
    title: `${dest.title} (${dest.district})`,
    description: dest.summary,
    keywords: dest.seoKeywords,
    alternates: {
      canonical: `/destinos/${dest.slug}`,
    },
    openGraph: {
      type: "article",
      title: `${dest.title} — Guía de ${dest.district} | ExplorIA`,
      description: dest.subtitle,
      url: `/destinos/${dest.slug}`,
      images: [
        {
          url: dest.image,
          width: 1200,
          height: 630,
          alt: `${dest.title} en ${dest.district}, Lima — guía turística ExplorIA`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${dest.title} (${dest.district}) | ExplorIA`,
      description: dest.subtitle,
      images: [dest.image],
    },
  };
}

export default async function DestinationDetailPage({ params }: DestinationPageProps) {
  const { slug } = await params;
  const dest = getDestinationBySlug(slug);

  if (!dest) {
    notFound();
  }

  const otherDestinations = DESTINATION_GUIDES.filter((item) => item.slug !== dest.slug).slice(
    0,
    3
  );

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TouristAttraction",
        name: dest.title,
        description: dest.summary,
        image: `${env.siteUrl}${dest.image}`,
        url: `${env.siteUrl}/destinos/${dest.slug}`,
        inLanguage: "es-PE",
        isAccessibleForFree: dest.budget.toLowerCase().includes("libre"),
        address: {
          "@type": "PostalAddress",
          addressLocality: dest.district,
          addressRegion: "Lima",
          addressCountry: "PE",
        },
        geo: {
          "@type": "GeoCoordinates",
          latitude: dest.geo.latitude,
          longitude: dest.geo.longitude,
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Inicio",
            item: env.siteUrl,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Destinos",
            item: `${env.siteUrl}/#destinos`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: dest.title,
            item: `${env.siteUrl}/destinos/${dest.slug}`,
          },
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen bg-[#FAF9F7] text-[#151415]">
      <JsonLd data={jsonLd} />

      <GuideHeader
        sectionLabel="Destinos"
        sectionHref="/#destinos"
        currentTitle={dest.title}
      />

      <main className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-12 space-y-12">
        {/* Hero editorial */}
        <section className="relative rounded-[32px] overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.12)] min-h-[340px] sm:min-h-[430px] flex items-end">
          <Image
            src={dest.image}
            alt={`${dest.title} en ${dest.district}, Lima — guía turística ExplorIA`}
            fill
            priority
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/15" />

          <div className="relative z-10 w-full p-6 sm:p-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/20 px-3.5 py-1 text-[12px] font-semibold text-white">
                <MapPin className="w-3.5 h-3.5 text-[#FE6E3C]" />
                {dest.district}, Lima
              </span>
              <h1 className="mt-3 text-[32px] sm:text-[46px] font-extrabold text-white leading-[1.1] tracking-tight">
                {dest.title}
              </h1>
              <p className="mt-3 text-[15px] sm:text-[17px] text-white/85 leading-relaxed">
                {dest.subtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <SaveToRouteButton
                variant="dark-pill"
                item={{
                  id: `destination:${dest.slug}`,
                  slug: dest.slug,
                  kind: "destination",
                  title: dest.title,
                  subtitle: dest.subtitle,
                  meta: dest.district,
                  image: dest.image,
                  prompt: dest.prompt,
                }}
              />

              <Link
                href={`/?prompt=${encodeURIComponent(dest.prompt)}`}
                prefetch={false}
                className="h-[44px] px-6 rounded-full bg-[#FE6E3C] text-white text-[14px] font-semibold inline-flex items-center justify-center gap-2 shadow-[0_12px_30px_rgba(254,110,60,0.4)] hover:opacity-95 hover:-translate-y-0.5 transition shrink-0"
              >
                <Sparkles className="w-4 h-4" />
                <span>Preguntar a ExplorIA</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Datos rápidos */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { icon: MapPin, label: "Distrito", value: dest.district },
            { icon: Clock, label: "Duración sugerida", value: dest.duration },
            { icon: Sun, label: "Mejor momento", value: dest.bestTime },
            { icon: Wallet, label: "Presupuesto", value: dest.budget },
          ].map(({ icon: Icon, label, value }) => (
            <div
              key={label}
              className="rounded-2xl bg-white border border-black/5 p-5 shadow-[0_8px_24px_rgba(0,0,0,0.03)]"
            >
              <div className="w-9 h-9 rounded-xl bg-[#FE6E3C]/10 text-[#FE6E3C] flex items-center justify-center mb-3">
                <Icon className="w-4 h-4" />
              </div>
              <p className="text-[12px] font-semibold uppercase tracking-wider text-neutral-500">
                {label}
              </p>
              <p className="mt-1 text-[15px] font-bold text-[#151415]">{value}</p>
            </div>
          ))}
        </section>

        {/* Contenido editorial */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-6">
            <div className="rounded-3xl bg-white border border-black/5 p-6 sm:p-8 shadow-[0_12px_32px_rgba(0,0,0,0.04)]">
              <p className="text-[#FE6E3C] text-[12px] font-bold uppercase tracking-[0.2em] mb-2">
                Resumen de la guía
              </p>
              <h2 className="text-[24px] font-extrabold text-[#151415] mb-4">
                Por qué visitar {dest.title}
              </h2>
              <p className="text-[15px] text-neutral-700 leading-[1.8]">{dest.summary}</p>
            </div>

            <div className="rounded-3xl bg-white border border-black/5 p-6 sm:p-8 shadow-[0_12px_32px_rgba(0,0,0,0.04)]">
              <h2 className="text-[20px] font-extrabold text-[#151415] mb-4 flex items-center gap-2">
                <Compass className="w-5 h-5 text-[#FE6E3C]" />
                <span>Imperdibles en tu recorrido</span>
              </h2>
              <ul className="space-y-3">
                {dest.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-[14.5px] text-neutral-700">
                    <CheckCircle2 className="w-4 h-4 text-[#FE6E3C] mt-1 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <aside className="lg:col-span-5 space-y-6">
            <div className="rounded-3xl bg-[#151415] text-white p-6 sm:p-8 shadow-[0_18px_45px_rgba(0,0,0,0.16)]">
              <p className="text-[#FE6E3C] text-[12px] font-bold uppercase tracking-[0.2em] mb-2">
                Consejos locales
              </p>
              <h2 className="text-[20px] font-extrabold mb-4">Antes de ir</h2>
              <ul className="space-y-3 text-[14px] text-white/85">
                {dest.localTips.map((tip) => (
                  <li key={tip} className="flex items-start gap-2.5">
                    <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#FE6E3C] shrink-0" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-6 pt-5 border-t border-white/10">
                <Link
                  href={`/?prompt=${encodeURIComponent(dest.prompt)}`}
                  prefetch={false}
                  className="w-full h-[44px] rounded-full bg-white text-[#151415] text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#FE6E3C] hover:text-white transition"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Armar ruta personalizada con IA</span>
                </Link>
              </div>
            </div>
          </aside>
        </section>

        {/* Comunidad: Server Component cacheado + Server Action con useActionState */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-4 border-t border-black/5">
          <div className="lg:col-span-6 space-y-4">
            <div>
              <p className="text-[#FE6E3C] text-[12px] font-bold uppercase tracking-[0.2em]">
                Comunidad ExplorIA
              </p>
              <h2 className="mt-1 text-[24px] font-extrabold text-[#151415]">
                Tips recientes de viajeros
              </h2>
            </div>

            <Suspense fallback={<TravelerTipsSkeleton />}>
              <TravelerTipsList slug={dest.slug} />
            </Suspense>
          </div>

          <div className="lg:col-span-6">
            <TravelerTipForm slug={dest.slug} />
          </div>
        </section>

        {/* Otros destinos relacionados */}
        <section className="pt-6 border-t border-black/5">
          <div className="flex items-center justify-between gap-4 mb-6">
            <h2 className="text-[22px] font-extrabold text-[#151415]">
              Sigue explorando Lima
            </h2>
            <Link
              href="/#destinos"
              className="text-[13.5px] font-semibold text-[#FE6E3C] hover:underline inline-flex items-center gap-1"
            >
              <span>Ver todos</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {otherDestinations.map((item) => (
              <Link
                key={item.slug}
                href={`/destinos/${item.slug}`}
                className="group rounded-3xl overflow-hidden bg-white border border-black/5 shadow-[0_12px_28px_rgba(0,0,0,0.05)] hover:-translate-y-1 transition"
              >
                <div className="relative h-[165px] w-full overflow-hidden">
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-4">
                  <p className="text-[11.5px] font-semibold text-[#FE6E3C] uppercase tracking-wider">
                    {item.district}
                  </p>
                  <h3 className="mt-1 text-[16px] font-bold text-[#151415] group-hover:text-[#FE6E3C] transition-colors">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-[13px] text-neutral-600 line-clamp-2">
                    {item.subtitle}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
