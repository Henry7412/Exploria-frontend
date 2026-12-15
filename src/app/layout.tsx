import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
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

export const metadata: Metadata = {
  title: "ExplorIA — Tu guía turística inteligente",
  description:
    "Descubre destinos, gastronomía, planes y experiencias en Lima con el asistente turístico inteligente de ExplorIA.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body
        className={`
          ${geistSans.variable}
          ${geistMono.variable}
          antialiased
          scroll-smooth
        `}
      >
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
