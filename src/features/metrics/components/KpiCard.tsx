type KpiCardProps = {
  title: string;
  value: string | number;
  subtitle?: string;
};

export default function KpiCard({ title, value, subtitle }: KpiCardProps) {
  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm">
      <div className="text-xs font-semibold text-neutral-600">{title}</div>
      <div className="mt-2 text-3xl font-bold text-[#151415]">{value}</div>
      {subtitle ? <div className="mt-2 text-xs text-neutral-500">{subtitle}</div> : null}
    </div>
  );
}
