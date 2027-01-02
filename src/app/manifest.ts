import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ExplorIA — Guía Turístico Inteligente de Lima",
    short_name: "ExplorIA",
    description:
      "Asistente virtual de turismo inteligente en Lima con rutas a medida, destinos icónicos, gastronomía peruana y chat IA por texto, voz o fotos.",
    start_url: "/",
    display: "standalone",
    background_color: "#FAF9F7",
    theme_color: "#FE6E3C",
    lang: "es-PE",
    categories: ["travel", "navigation", "food"],
  };
}
