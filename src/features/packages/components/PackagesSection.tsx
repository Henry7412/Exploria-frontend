"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Check, Sparkles } from "lucide-react";
import { useAuth } from "@/features/auth";
import { useCredits } from "@/features/credits";
import { getErrorMessage } from "@/shared/lib/errors";
import { formatPricePEN } from "@/shared/lib/format";
import OrderConfirmationModal, {
  type OrderConfirmationDetails,
} from "@/shared/ui/OrderConfirmationModal";
import { getLandingPackages, requestCreditsByPackage } from "@/features/packages/api/packages.api";
import {
  packageFeatures,
  packageLabel,
  packageStyle,
} from "@/features/packages/helpers/packages.helpers";
import type { LandingPackage } from "@/features/packages/types/packages.types";
import PackageCardSkeleton from "./PackageCardSkeleton";

type UiPackage = {
  id: string;
  label: string;
  price: string;
  features: string[];
  bg: string;
  text: string;
  highlight?: boolean;
  raw: LandingPackage;
};

function PackageCard({
  pack,
  index,
  onChoose,
  loading,
}: {
  pack: UiPackage;
  index: number;
  onChoose: (p: UiPackage) => void;
  loading?: boolean;
}) {
  const isHighlight = !!pack.highlight;

  const headerColor = isHighlight ? "text-white" : "text-[#151415]";
  const subTextColor = isHighlight ? "text-white/85" : "text-neutral-500";
  const featuresColor = isHighlight ? "text-white/95" : "text-[#444444]";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ delay: index * 0.07, duration: 0.45 }}
      whileHover={{ y: -6 }}
      className={`
        relative
        ${pack.bg} ${pack.text}
        w-[235px]
        min-h-[275px]
        rounded-[28px]
        px-6 pt-7 pb-8
        shadow-[0_18px_45px_rgba(0,0,0,0.08)]
        border ${isHighlight ? "border-[#FE6E3C]" : "border-black/5"}
        flex flex-col justify-between
      `}
      style={{ color: isHighlight ? "#FFFFFF" : undefined }}
    >
      {isHighlight && (
        <span className="absolute -top-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-1 rounded-full bg-[#151415] text-white px-3 py-1 text-[11px] font-bold tracking-wide shadow-md whitespace-nowrap">
          <Sparkles className="w-3 h-3 text-[#FE6E3C]" />
          Mejor valor
        </span>
      )}

      <div>
        <div className="text-center mb-5">
          <p className={`text-[14px] tracking-wider font-extrabold uppercase ${headerColor}`}>
            {pack.label}
          </p>

          <p className={`text-[12px] mt-1 ${subTextColor}`}>Costo</p>

          <p className={`text-[26px] mt-1 font-extrabold tracking-tight ${headerColor}`}>
            {pack.price}
          </p>
        </div>

        <ul className={`text-[13.5px] leading-[1.5] space-y-2.5 ${featuresColor}`}>
          {pack.features.map((f) => (
            <li key={f} className="flex items-start gap-2">
              <Check
                className={`w-4 h-4 mt-0.5 shrink-0 ${
                  isHighlight ? "text-white" : "text-[#FE6E3C]"
                }`}
              />
              <span>{f}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-6 flex justify-center">
        <button
          onClick={() => onChoose(pack)}
          disabled={loading}
          className={`
            w-full
            h-[40px]
            rounded-full
            text-[13px]
            font-semibold
            transition
            cursor-pointer
            ${
              isHighlight
                ? "bg-white text-[#151415] hover:bg-neutral-100 shadow-sm"
                : "bg-[#151415] text-white hover:bg-[#FE6E3C]"
            }
            ${loading ? "opacity-60 cursor-not-allowed" : ""}
          `}
        >
          {loading ? "Procesando..." : "Elegir paquete"}
        </button>
      </div>
    </motion.div>
  );
}

export default function PackagesSection() {
  const { isAuthenticated } = useAuth();
  const { refreshCredits } = useCredits();
  const [packages, setPackages] = useState<LandingPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [requestingId, setRequestingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderConfirmationDetails | null>(null);

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        setLoading(true);
        setError(null);

        const res = await getLandingPackages();
        if (!mounted) return;

        setPackages(res?.items ?? []);
      } catch (e: unknown) {
        if (mounted) {
          setError(getErrorMessage(e, "Error cargando paquetes"));
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  const uiPackages: UiPackage[] = useMemo(() => {
    return packages.map((p) => {
      const style = packageStyle(p.name);
      const price = !p.amount || p.amount === 0 ? "Gratis" : formatPricePEN(p.amount);

      return {
        id: p._id,
        label: packageLabel(p.name),
        price,
        features: packageFeatures(p),
        bg: style.bg,
        text: style.text,
        highlight: style.highlight,
        raw: p,
      };
    });
  }, [packages]);

  const onChoose = async (pack: UiPackage) => {
    setError(null);

    if (!isAuthenticated) {
      setError("Primero inicia sesión para solicitar un paquete.");
      return;
    }

    try {
      setRequestingId(pack.id);
      await requestCreditsByPackage({ package: pack.id });

      const cleanName = pack.label
        .replace(/[_-]+/g, " ")
        .trim()
        .toLowerCase()
        .replace(/\b\w/g, (ch) => ch.toUpperCase());

      setConfirmedOrder({
        kind: "package",
        title: `Paquete ${cleanName}`,
        price: pack.price,
        credits: pack.raw.credits,
      });
      void refreshCredits();
    } catch (e: unknown) {
      setError(getErrorMessage(e, "No se pudo solicitar el paquete"));
    } finally {
      setRequestingId(null);
    }
  };

  return (
    <section
      id="paquetes"
      className="w-full bg-[#FAF9F7] flex justify-center py-20 sm:py-24 scroll-mt-[80px]"
    >
      <div className="max-w-[1100px] w-full px-4 sm:px-6 lg:px-10">
        <div className="text-center mb-12">
          <p className="text-[#FE6E3C] text-[13px] font-bold uppercase tracking-[0.2em] mb-2">
            Paquetes de créditos
          </p>
          <h2 className="text-[#151415] text-[28px] sm:text-[34px] font-extrabold leading-[1.2]">
            Recarga créditos cuando los necesites
          </h2>
          <p className="mt-3 text-[14.5px] text-neutral-600 max-w-xl mx-auto">
            Sin suscripciones obligatorias: elige el paquete perfecto según la duración de tu
            estadía.
          </p>

          {error && (
            <div className="mt-4 inline-block rounded-xl bg-red-50 border border-red-200 px-4 py-2 text-sm text-red-700">
              {error}
            </div>
          )}
        </div>

        <div className="flex justify-center">
          <div className="flex gap-6 flex-wrap justify-center">
            {loading
              ? Array.from({ length: 4 }).map((_, idx) => <PackageCardSkeleton key={idx} />)
              : uiPackages.map((pack, index) => (
                  <PackageCard
                    key={pack.id}
                    pack={pack}
                    index={index}
                    onChoose={onChoose}
                    loading={requestingId === pack.id}
                  />
                ))}
          </div>
        </div>
      </div>

      <OrderConfirmationModal
        details={confirmedOrder}
        onClose={() => setConfirmedOrder(null)}
      />
    </section>
  );
}
