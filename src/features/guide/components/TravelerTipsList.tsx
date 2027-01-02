import { getDestinationTips } from "@/features/guide/server/tips.queries";
import TravelerTipsListClient from "./TravelerTipsListClient";

export function TravelerTipsSkeleton() {
  return (
    <div className="space-y-4 animate-pulse" aria-label="Cargando tips de viajeros">
      {[1, 2].map((item) => (
        <div
          key={item}
          className="rounded-2xl border border-black/5 bg-white p-5 space-y-3"
        >
          <div className="flex items-center justify-between">
            <div className="h-4 w-32 rounded bg-neutral-200" />
            <div className="h-4 w-20 rounded bg-neutral-200" />
          </div>
          <div className="h-4 w-full rounded bg-neutral-200/80" />
          <div className="h-4 w-3/4 rounded bg-neutral-200/80" />
        </div>
      ))}
    </div>
  );
}

export default async function TravelerTipsList({ slug }: { slug: string }) {
  const tips = await getDestinationTips(slug);
  return <TravelerTipsListClient slug={slug} initialTips={tips} />;
}
