type GaugeProps = {
  label: string;
  percent: number;
  hint: string;
  valueRight?: string;
};

export default function Gauge({ label, percent, hint, valueRight }: GaugeProps) {
  const p = Math.max(0, Math.min(100, Number.isFinite(percent) ? percent : 0));

  return (
    <div className="rounded-2xl border border-neutral-200 bg-[#F8F8F8] p-4">
      <div className="mb-2 flex items-center justify-between">
        <div className="text-sm font-semibold text-[#151415]">{label}</div>
        <div className="text-xs font-semibold text-neutral-700">
          {valueRight ? valueRight : `${p}%`}
        </div>
      </div>

      <div className="h-3 w-full overflow-hidden rounded-full bg-white">
        <div className="h-full rounded-full bg-[#FE6E3C]" style={{ width: `${p}%` }} />
      </div>

      <div className="mt-2 text-xs text-neutral-600">{hint}</div>
    </div>
  );
}
