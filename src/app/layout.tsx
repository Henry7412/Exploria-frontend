import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { env } from "@/shared/config/env";
import { DEFAULT_LOCALE, MESSAGES } from "@/shared/i18n";
import AppProviders from "./providers";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const defaultMeta = MESSAGES[DEFAULT_LOCALE].meta;

export const viewport: Viewport = {
  themeColor: "#FE6E3C",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(env.siteUrl),
  applicationName: "ExplorIA",
  title: {
    default: defaultMeta.title,
    template: "%s | ExplorIA",
  },
  description: defaultMeta.description,
  keywords: [
    "ExplorIA",
    "guía turístico inteligente Lima",
    "asistente virtual de turismo Perú",
    "qué hacer en Lima",
    "qué hacer en Lima en 1 día",
    "itinerarios en Lima",
    "turismo en Lima",
    "Miraflores",
    "Barranco",
    "Centro Histórico de Lima",
    "gastronomía peruana",
    "dónde comer ceviche en Lima",
    "Lima travel guide AI",
    "things to do in Lima Peru",
  ],
  authors: [{ name: "ExplorIA" }],
  creator: "ExplorIA",
  publisher: "ExplorIA",
  category: "travel",
  alternates: {
    canonical: "/",
    languages: {
      "es-PE": "/?lang=es",
      en: "/?lang=en",
      "pt-BR": "/?lang=pt",
      fr: "/?lang=fr",
      "x-default": "/",
    },
  },
  openGraph: {
    type: "website",
    locale: "es_PE",
    alternateLocale: ["en_US", "pt_BR", "fr_FR"],
    siteName: "ExplorIA",
    title: defaultMeta.title,
    description: defaultMeta.description,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: defaultMeta.title,
    description: defaultMeta.description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang={DEFAULT_LOCALE}>
      <body
        className={`
          ${geistSans.variable}
          ${geistMono.variable}
          antialiased
          scroll-smooth
        `}
      >
        <AppProviders initialLocale={DEFAULT_LOCALE}>{children}</AppProviders>
      </body>
    </html>
  );
}
