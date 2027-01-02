import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  MapPin,
  Sparkles,
  UtensilsCrossed,
  Wallet,
  Wine,
} from "lucide-react";
import GuideHeader from "@/features/guide/components/GuideHeader";
import {
  GASTRONOMY_GUIDES,
  getGastronomyBySlug,
} from "@/features/guide/data/guide.catalog";
import { SaveToRouteButton } from "@/features/route-planner";
import { env } from "@/shared/config/env";
import JsonLd from "@/shared/seo/JsonLd";

type GastronomyPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return GASTRONOMY_GUIDES.map((dish) => ({ slug: dish.slug }));
}

export async function generateMetadata({
  params,
}: GastronomyPageProps): Promise<Metadata> {
  const { slug } = await params;
  const dish = getGastronomyBySlug(slug);
  if (!dish) {
    return { title: "Plato no encontrado" };
  }

  return {
    title: `${dish.title} — Gastronomía de Lima`,
    description: dish.summary,
    keywords: dish.seoKeywords,
    alternates: {
      canonical: `/gastronomia/${dish.slug}`,
    },
    openGraph: {
      type: "article",
      title: `${dish.title} — Guía Gastronómica de Lima | ExplorIA`,
      description: dish.subtitle,
      url: `/gastronomia/${dish.slug}`,
      images: [
        {
          url: dish.image,
          width: 1200,
          height: 630,
          alt: `${dish.title} — gastronomía peruana en Lima | ExplorIA`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${dish.title} — Gastronomía de Lima | ExplorIA`,
      description: dish.subtitle,
      images: [dish.image],
    },
  };
}

export default async function GastronomyDetailPage({ params }: GastronomyPageProps) {
  const { slug } = await params;
  const dish = getGastronomyBySlug(slug);

  if (!dish) {
    notFound();
  }

  const otherDishes = GASTRONOMY_GUIDES.filter((item) => item.slug !== dish.slug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "MenuItem",
        name: dish.title,
        description: dish.summary,
        image: `${env.siteUrl}${dish.image}`,
        url: `${env.siteUrl}/gastronomia/${dish.slug}`,
        inLanguage: "es-PE",
        menuAddOn: dish.bestPairing,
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
            name: "Gastronomía",
            item: `${env.siteUrl}/#gastronomia`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: dish.title,
            item: `${env.siteUrl}/gastronomia/${dish.slug}`,
          },
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen bg-[#151415] text-white">
      <JsonLd data={jsonLd} />

      <GuideHeader
        sectionLabel="Gastronomía"
        sectionHref="/#gastronomia"
        currentTitle={dish.title}
        dark
      />

      <main className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-12 space-y-12">
        {/* Hero gastronómico */}
        <section className="relative rounded-[32px] overflow-hidden border border-white/10 shadow-[0_24px_60px_rgba(0,0,0,0.5)] min-h-[340px] sm:min-h-[430px] flex items-end">
          <Image
            src={dish.image}
            alt={`${dish.title} — gastronomía peruana en Lima | ExplorIA`}
            fill
            priority
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/15" />

          <div className="relative z-10 w-full p-6 sm:p-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FE6E3C] px-3.5 py-1 text-[12px] font-bold text-white">
                <UtensilsCrossed className="w-3.5 h-3.5" />
                {dish.tag}
              </span>
              <h1 className="mt-3 text-[32px] sm:text-[46px] font-extrabold text-white leading-[1.1] tracking-tight">
                {dish.title}
              </h1>
              <p className="mt-3 text-[15px] sm:text-[17px] text-white/85 leading-relaxed">
                {dish.subtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <SaveToRouteButton
                variant="dark-pill"
                item={{
                  id: `gastronomy:${dish.slug}`,
                  slug: dish.slug,
                  kind: "gastronomy",
                  title: dish.title,
                  subtitle: dish.subtitle,
                  meta: dish.tag,
                  image: dish.image,
                  prompt: dish.prompt,
                }}
              />

              <Link
                href={`/?prompt=${encodeURIComponent(dish.prompt)}`}
                prefetch={false}
                className="h-[44px] px-6 rounded-full bg-[#FE6E3C] text-white text-[14px] font-semibold inline-flex items-center justify-center gap-2 shadow-[0_12px_30px_rgba(254,110,60,0.4)] hover:opacity-95 hover:-translate-y-0.5 transition shrink-0"
              >
                <Sparkles className="w-4 h-4" />
                <span>Dónde probarlo en Lima</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Fichas clave */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { icon: Wallet, label: "Rango referencial", value: dish.priceRange },
            { icon: Wine, label: "Maridaje ideal", value: dish.bestPairing },
            { icon: MapPin, label: "Tradición", value: dish.originNote },
          ].map(({ icon: Icon, label, value }) => (
            <div
              key={label}
              className="rounded-2xl bg-white/[0.04] border border-white/10 p-5"
            >
              <div className="w-9 h-9 rounded-xl bg-[#FE6E3C]/15 text-[#FE6E3C] flex items-center justify-center mb-3">
                <Icon className="w-4 h-4" />
              </div>
              <p className="text-[12px] font-semibold uppercase tracking-wider text-white/55">
                {label}
              </p>
              <p className="mt-1 text-[14.5px] font-semibold text-white/95 leading-snug">
                {value}
              </p>
            </div>
          ))}
        </section>

        {/* Historia + Ingredientes + Tips */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-6">
            <div className="rounded-3xl bg-white/[0.04] border border-white/10 p-6 sm:p-8">
              <p className="text-[#FE6E3C] text-[12px] font-bold uppercase tracking-[0.2em] mb-2">
                Identidad culinaria
              </p>
              <h2 className="text-[24px] font-extrabold text-white mb-4">
                Sobre {dish.title}
              </h2>
              <p className="text-[15px] text-white/80 leading-[1.8]">{dish.summary}</p>
            </div>

            <div className="rounded-3xl bg-white/[0.04] border border-white/10 p-6 sm:p-8">
              <h2 className="text-[20px] font-extrabold text-white mb-4">
                Ingredientes clave
              </h2>
              <ul className="space-y-3">
                {dish.keyIngredients.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-[14.5px] text-white/85">
                    <CheckCircle2 className="w-4 h-4 text-[#FE6E3C] mt-1 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <aside className="lg:col-span-5">
            <div className="rounded-3xl bg-white text-[#151415] p-6 sm:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.35)]">
              <p className="text-[#FE6E3C] text-[12px] font-bold uppercase tracking-[0.2em] mb-2">
                Recomendaciones locales
              </p>
              <h2 className="text-[20px] font-extrabold mb-4">
                Cómo disfrutarlo como un limeño
              </h2>
              <ul className="space-y-3 text-[14px] text-neutral-700">
                {dish.whereToTryTips.map((tip) => (
                  <li key={tip} className="flex items-start gap-2.5">
                    <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#FE6E3C] shrink-0" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-6 pt-5 border-t border-neutral-200">
                <Link
                  href={`/?prompt=${encodeURIComponent(dish.prompt)}`}
                  prefetch={false}
                  className="w-full h-[44px] rounded-full bg-[#151415] text-white text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#FE6E3C] transition"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Pedir ruta gastronómica a ExplorIA</span>
                </Link>
              </div>
            </div>
          </aside>
        </section>

        {/* Otros sabores */}
        <section className="pt-6 border-t border-white/10">
          <div className="flex items-center justify-between gap-4 mb-6">
            <h2 className="text-[22px] font-extrabold text-white">
              Más sabores imperdibles de Lima
            </h2>
            <Link
              href="/#gastronomia"
              className="text-[13.5px] font-semibold text-[#FE6E3C] hover:underline inline-flex items-center gap-1"
            >
              <span>Ver sección completa</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {otherDishes.map((item) => (
              <Link
                key={item.slug}
                href={`/gastronomia/${item.slug}`}
                className="group rounded-3xl overflow-hidden bg-white/[0.04] border border-white/10 hover:border-[#FE6E3C]/50 hover:-translate-y-1 transition"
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
                    {item.tag}
                  </p>
                  <h3 className="mt-1 text-[16px] font-bold text-white group-hover:text-[#FE6E3C] transition-colors">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-[13px] text-white/70 line-clamp-2">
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
