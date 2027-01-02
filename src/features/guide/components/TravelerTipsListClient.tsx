"use client";

import { useEffect, useState } from "react";
import { MessageSquareQuote, Star } from "lucide-react";
import {
  TRAVELER_TIP_CREATED_EVENT,
  type TravelerTipRecord,
} from "@/features/guide/lib/tips.validation";

type TravelerTipsListClientProps = {
  slug: string;
  initialTips: TravelerTipRecord[];
};

export default function TravelerTipsListClient({
  slug,
  initialTips,
}: TravelerTipsListClientProps) {
  const [addedTips, setAddedTips] = useState<TravelerTipRecord[]>([]);

  useEffect(() => {
    const onTipCreated = (event: Event) => {
      const tip = (event as CustomEvent<TravelerTipRecord>).detail;
      if (!tip || tip.slug !== slug) return;
      setAddedTips((prev) =>
        prev.some((existing) => existing.id === tip.id) ? prev : [tip, ...prev]
      );
    };

    window.addEventListener(TRAVELER_TIP_CREATED_EVENT, onTipCreated);
    return () => window.removeEventListener(TRAVELER_TIP_CREATED_EVENT, onTipCreated);
  }, [slug]);

  const seen = new Set<string>();
  const tips: TravelerTipRecord[] = [];
  for (const item of [...addedTips, ...initialTips]) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    tips.push(item);
  }

  if (tips.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-neutral-300 bg-white/70 p-6 text-center text-[14px] text-neutral-600">
        Aún no hay recomendaciones de viajeros para este lugar. Sé el primero en dejar tu consejo.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {tips.map((item) => (
        <article
          key={item.id}
          className="rounded-2xl border border-black/5 bg-white p-5 shadow-[0_8px_24px_rgba(0,0,0,0.03)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-[#FE6E3C]/12 text-[#FE6E3C] text-[12px] font-bold flex items-center justify-center shrink-0">
                {item.author.slice(0, 1).toUpperCase()}
              </span>
              <div>
                <p className="text-[14px] font-bold text-[#151415] leading-tight">{item.author}</p>
                <p className="text-[11.5px] text-neutral-500">{item.createdAt}</p>
              </div>
            </div>

            <div
              className="flex items-center gap-0.5"
              aria-label={`Calificación ${item.rating} de 5`}
            >
              {Array.from({ length: 5 }).map((_, idx) => (
                <Star
                  key={idx}
                  className={`w-3.5 h-3.5 ${
                    idx < item.rating
                      ? "fill-[#FE6E3C] text-[#FE6E3C]"
                      : "text-neutral-200"
                  }`}
                />
              ))}
            </div>
          </div>

          <p className="text-[14px] text-neutral-700 leading-relaxed flex items-start gap-2">
            <MessageSquareQuote className="w-4 h-4 text-[#FE6E3C] mt-0.5 shrink-0" />
            <span>{item.tip}</span>
          </p>
        </article>
      ))}
    </div>
  );
}
