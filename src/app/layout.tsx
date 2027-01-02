import type { Metadata } from "next";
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

export const metadata: Metadata = {
  metadataBase: new URL(env.siteUrl),
  title: {
    default: defaultMeta.title,
    template: "%s | ExplorIA",
  },
  description: defaultMeta.description,
  keywords: [
    "Lima",
    "turismo en Lima",
    "guía turístico inteligente",
    "gastronomía peruana",
    "itinerarios en Lima",
    "ExplorIA",
    "Barranco",
    "Miraflores",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "es_PE",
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
