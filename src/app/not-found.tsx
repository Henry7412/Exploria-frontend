import Link from "next/link";
import { ArrowLeft, Compass, MapPin } from "lucide-react";
import BrandLogo from "@/shared/ui/BrandLogo";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-[#FAF9F7] flex flex-col items-center justify-center px-6 py-16 text-center">
      <div className="max-w-lg w-full rounded-[32px] bg-white border border-black/5 shadow-[0_24px_60px_rgba(0,0,0,0.06)] p-8 sm:p-12">
        <div className="flex justify-center mb-6">
          <BrandLogo size="md" />
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FE6E3C]/10 text-[#FE6E3C] px-3.5 py-1 text-[12px] font-bold tracking-wider uppercase">
          <Compass className="w-3.5 h-3.5" />
          Error 404
        </span>

        <h1 className="mt-4 text-[28px] sm:text-[34px] font-extrabold text-[#151415] leading-tight">
          Esta ruta no está en nuestro mapa
        </h1>

        <p className="mt-3 text-[14.5px] text-neutral-600 leading-relaxed">
          La dirección que buscas no existe o fue movida. Puedes volver al inicio de ExplorIA o
          descubrir una de nuestras guías recomendadas de Lima.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/"
            className="w-full sm:w-auto h-[44px] px-6 rounded-full bg-[#151415] text-white text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#FE6E3C] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver al inicio</span>
          </Link>

          <Link
            href="/destinos/puente-de-los-suspiros"
            className="w-full sm:w-auto h-[44px] px-6 rounded-full border border-neutral-200 bg-white text-[#151415] text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 hover:border-[#FE6E3C] hover:text-[#FE6E3C] transition-colors"
          >
            <MapPin className="w-4 h-4" />
            <span>Explorar Barranco</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
