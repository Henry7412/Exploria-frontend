import Link from "next/link";
import { ArrowLeft, ChevronRight } from "lucide-react";
import { MyRouteNavButton } from "@/features/route-planner";
import BrandLogo from "@/shared/ui/BrandLogo";

type GuideHeaderProps = {
  sectionLabel: string;
  sectionHref: string;
  currentTitle: string;
  dark?: boolean;
};

export default function GuideHeader({
  sectionLabel,
  sectionHref,
  currentTitle,
  dark = false,
}: GuideHeaderProps) {
  return (
    <header
      className={`sticky top-0 z-40 w-full border-b backdrop-blur-xl ${
        dark
          ? "bg-[#151415]/90 border-white/10 text-white"
          : "bg-white/90 border-black/5 text-[#151415]"
      }`}
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 h-[72px] flex items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <Link href="/" className="shrink-0" aria-label="Volver al inicio de ExplorIA">
            <BrandLogo size="sm" />
          </Link>

          <nav
            aria-label="Breadcrumb"
            className={`hidden md:flex items-center gap-1.5 text-[13px] min-w-0 ${
              dark ? "text-white/65" : "text-neutral-500"
            }`}
          >
            <Link
              href="/"
              className={`transition-colors ${dark ? "hover:text-white" : "hover:text-[#151415]"}`}
            >
              Inicio
            </Link>
            <ChevronRight className="w-3.5 h-3.5 shrink-0 opacity-60" />
            <Link
              href={sectionHref}
              className={`transition-colors ${dark ? "hover:text-white" : "hover:text-[#151415]"}`}
            >
              {sectionLabel}
            </Link>
            <ChevronRight className="w-3.5 h-3.5 shrink-0 opacity-60" />
            <span
              className={`font-semibold truncate ${dark ? "text-white" : "text-[#151415]"}`}
              aria-current="page"
            >
              {currentTitle}
            </span>
          </nav>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <MyRouteNavButton dark={dark} withDrawer />

          <Link
            href={sectionHref}
            className={`h-[38px] px-4 rounded-full text-[13px] font-semibold inline-flex items-center gap-1.5 transition shrink-0 ${
              dark
                ? "bg-white/10 text-white hover:bg-[#FE6E3C]"
                : "bg-neutral-100 text-[#151415] hover:bg-[#151415] hover:text-white"
            }`}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Volver a ExplorIA</span>
            <span className="sm:hidden">Volver</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
