"use client";

import { useEffect } from "react";
import { CheckCircle2, Clock, X, Zap } from "lucide-react";
import { useI18n } from "@/shared/i18n";

export type OrderConfirmationDetails = {
  kind: "plan" | "package";
  title: string;
  price: string;
  credits?: number;
};

type OrderConfirmationModalProps = {
  details: OrderConfirmationDetails | null;
  onClose: () => void;
};

export default function OrderConfirmationModal({
  details,
  onClose,
}: OrderConfirmationModalProps) {
  const { messages, format } = useI18n();
  const t = messages.orderModal;

  useEffect(() => {
    if (!details) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [details, onClose]);

  if (!details) return null;

  const isPlan = details.kind === "plan";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-confirmation-title"
      className="fixed inset-0 z-[160] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md rounded-3xl border border-neutral-200 bg-white p-7 shadow-[0_24px_70px_rgba(0,0,0,0.22)]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={t.closeAria}
          className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full text-neutral-400 transition hover:bg-neutral-100 hover:text-[#151415] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-200 bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-7 w-7" />
          </div>

          <h2
            id="order-confirmation-title"
            className="text-[21px] font-extrabold text-[#151415] leading-tight"
          >
            {t.title}
          </h2>

          <p className="mt-2 text-[13.5px] text-neutral-600 leading-relaxed">
            {isPlan ? t.subtitlePlan : t.subtitlePackage}
          </p>
        </div>

        <div className="mt-5 rounded-2xl border border-neutral-200/80 bg-[#FAF9F7] p-4 space-y-2.5 text-[13px]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-neutral-500">{isPlan ? t.labelPlan : t.labelPackage}</span>
            <span className="font-bold text-[#151415]">{details.title}</span>
          </div>

          {typeof details.credits === "number" && details.credits > 0 && (
            <div className="flex items-center justify-between gap-2">
              <span className="text-neutral-500">{t.includedCredits}</span>
              <span className="inline-flex items-center gap-1 font-bold text-[#151415]">
                <Zap className="h-3.5 w-3.5 text-amber-500" />
                {format(t.creditsCount, { count: details.credits })}
              </span>
            </div>
          )}

          <div className="flex items-center justify-between gap-2">
            <span className="text-neutral-500">{t.amount}</span>
            <span className="font-bold text-[#151415]">{details.price}</span>
          </div>

          <div className="pt-2 border-t border-neutral-200/70 flex items-center justify-between gap-2">
            <span className="text-neutral-500">{t.status}</span>
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11.5px] font-semibold text-amber-700">
              <Clock className="h-3 w-3" />
              {t.statusPending}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-6 h-[44px] w-full rounded-full bg-[#FE6E3C] text-white text-[14px] font-semibold shadow-[0_8px_22px_rgba(254,110,60,0.32)] transition hover:opacity-95 cursor-pointer"
        >
          {t.confirmBtn}
        </button>
      </div>
    </div>
  );
}
