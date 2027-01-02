"use client";

import { useState } from "react";
import { ChevronDown, Sparkles } from "lucide-react";
import { useI18n } from "@/shared/i18n";

type FaqSectionProps = {
  onAskAssistant?: (prompt?: string) => void;
};

export default function FaqSection({ onAskAssistant }: FaqSectionProps) {
  const { messages } = useI18n();
  const t = messages.faq;
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="preguntas-frecuentes"
      className="bg-[#FAF9F7] py-16 sm:py-20 border-t border-black/5"
    >
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-4 space-y-4">
            <p className="text-[#FE6E3C] text-[12px] font-bold uppercase tracking-[0.2em]">
              {t.eyebrow}
            </p>
            <h2 className="text-[28px] sm:text-[34px] font-extrabold text-[#151415] leading-[1.15] tracking-tight">
              {t.title}
            </h2>
            <p className="text-[14.5px] text-neutral-600 leading-relaxed">
              {t.subtitle}
            </p>

            {onAskAssistant && (
              <div className="pt-2">
                <p className="text-[13px] font-medium text-neutral-500 mb-3">
                  {t.ctaPrompt}
                </p>
                <button
                  type="button"
                  onClick={() => onAskAssistant()}
                  className="h-[44px] px-5 rounded-full bg-[#151415] text-white text-[13.5px] font-semibold inline-flex items-center gap-2 hover:bg-[#FE6E3C] transition cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{t.ctaButton}</span>
                </button>
              </div>
            )}
          </div>

          <div className="lg:col-span-8 space-y-3">
            {t.items.map((item, idx) => {
              const isOpen = openIndex === idx;
              const panelId = `faq-panel-${idx}`;
              const buttonId = `faq-trigger-${idx}`;

              return (
                <div
                  key={item.question}
                  className="rounded-2xl border border-black/[0.06] bg-white shadow-[0_8px_24px_rgba(0,0,0,0.03)] overflow-hidden transition-colors"
                >
                  <h3>
                    <button
                      id={buttonId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenIndex(isOpen ? null : idx)}
                      className="w-full px-5 sm:px-6 py-4 sm:py-5 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-neutral-50/70 transition-colors"
                    >
                      <span className="text-[15px] sm:text-[16px] font-bold text-[#151415] leading-snug">
                        {item.question}
                      </span>
                      <ChevronDown
                        className={`w-5 h-5 shrink-0 text-[#FE6E3C] transition-transform duration-200 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </h3>

                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    hidden={!isOpen}
                    className="px-5 sm:px-6 pb-5 text-[14px] text-neutral-600 leading-[1.75] border-t border-neutral-100 pt-3.5"
                  >
                    {item.answer}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
