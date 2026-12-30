"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

export type AdminSelectOption<T extends string = string> = {
  value: T;
  label: string;
};

type AdminSelectProps<T extends string = string> = {
  value: T;
  options: AdminSelectOption<T>[];
  onChange: (value: T) => void;
  placeholder?: string;
  disabled?: boolean;
  ariaLabel?: string;
};

export default function AdminSelect<T extends string = string>({
  value,
  options,
  onChange,
  placeholder = "Seleccionar...",
  disabled = false,
  ariaLabel,
}: AdminSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const selected = options.find((opt) => opt.value === value);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative w-full">
      <button
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => setOpen((prev) => !prev)}
        className={`h-10 w-full rounded-xl border px-3.5 text-[13px] flex items-center justify-between gap-2 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
          open
            ? "border-[#FE6E3C] bg-white ring-2 ring-[#FE6E3C]/15 text-[#151415]"
            : "border-neutral-200 bg-neutral-50/70 text-[#151415] hover:border-neutral-300 hover:bg-white"
        }`}
      >
        <span className={`truncate font-medium ${selected ? "text-[#151415]" : "text-neutral-400"}`}>
          {selected?.label ?? placeholder}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-neutral-400 transition-transform duration-150 ${
            open ? "rotate-180 text-[#FE6E3C]" : ""
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute left-0 right-0 z-50 mt-1.5 rounded-2xl border border-neutral-200/90 bg-white p-1.5 shadow-[0_16px_44px_rgba(0,0,0,0.12)]"
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`w-full rounded-xl px-3 py-2 text-left text-[13px] flex items-center justify-between gap-2 transition cursor-pointer ${
                  isSelected
                    ? "bg-[#FE6E3C]/10 text-[#FE6E3C] font-semibold"
                    : "text-[#151415] hover:bg-neutral-100/80 font-medium"
                }`}
              >
                <span className="truncate">{opt.label}</span>
                {isSelected && <Check className="h-3.5 w-3.5 shrink-0 text-[#FE6E3C]" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
