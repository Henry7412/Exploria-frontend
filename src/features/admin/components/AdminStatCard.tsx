import type { LucideIcon } from "lucide-react";

type StatTone = "neutral" | "accent" | "success" | "warning" | "danger";

type AdminStatCardProps = {
  label: string;
  value: string | number;
  hint?: string;
  icon: LucideIcon;
  tone?: StatTone;
};

const TONE_ICON_STYLES: Record<StatTone, string> = {
  neutral: "bg-neutral-100 text-[#151415]",
  accent: "bg-[#FE6E3C]/12 text-[#FE6E3C]",
  success: "bg-emerald-50 text-emerald-600",
  warning: "bg-amber-50 text-amber-600",
  danger: "bg-red-50 text-red-600",
};

export default function AdminStatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "neutral",
}: AdminStatCardProps) {
  return (
    <div className="rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-xs flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-[12.5px] font-medium text-neutral-500 truncate">{label}</p>
        <p className="mt-1.5 text-[26px] font-extrabold tracking-tight text-[#151415] leading-none">
          {value}
        </p>
        {hint && <p className="mt-1.5 text-[11.5px] text-neutral-400 truncate">{hint}</p>}
      </div>
      <div
        className={`h-10 w-10 shrink-0 rounded-xl flex items-center justify-center ${TONE_ICON_STYLES[tone]}`}
      >
        <Icon className="h-5 w-5" />
      </div>
    </div>
  );
}
