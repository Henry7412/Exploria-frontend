"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Calendar, ChevronLeft, ChevronRight, X } from "lucide-react";

const MONTHS_ES = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];

const WEEKDAYS_ES = ["Do", "Lu", "Ma", "Mi", "Ju", "Vi", "Sá"];

function parseIsoDate(iso?: string): Date | null {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) {
    return null;
  }
  return date;
}

function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatDisplayDate(iso?: string): string {
  const date = parseIsoDate(iso);
  if (!date) return "";
  return date.toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

type AdminDatePickerProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
};

export default function AdminDatePicker({
  value,
  onChange,
  placeholder = "Seleccionar fecha",
  ariaLabel,
}: AdminDatePickerProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const selectedDate = useMemo(() => parseIsoDate(value), [value]);
  const todayIso = useMemo(() => toIsoDate(new Date()), []);

  const initialView = selectedDate ?? new Date();
  const [viewYear, setViewYear] = useState(initialView.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialView.getMonth());

  const handleToggleOpen = () => {
    if (!open) {
      const target = selectedDate ?? new Date();
      setViewYear(target.getFullYear());
      setViewMonth(target.getMonth());
    }
    setOpen((prev) => !prev);
  };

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

  const calendarCells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1);
    const startWeekday = firstDay.getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const prevMonthDays = new Date(viewYear, viewMonth, 0).getDate();

    const cells: Array<{ iso: string; day: number; inCurrentMonth: boolean }> = [];

    for (let i = startWeekday - 1; i >= 0; i -= 1) {
      const day = prevMonthDays - i;
      const d = new Date(viewYear, viewMonth - 1, day);
      cells.push({ iso: toIsoDate(d), day, inCurrentMonth: false });
    }

    for (let day = 1; day <= daysInMonth; day += 1) {
      const d = new Date(viewYear, viewMonth, day);
      cells.push({ iso: toIsoDate(d), day, inCurrentMonth: true });
    }

    while (cells.length < 42) {
      const nextDay = cells.length - (startWeekday + daysInMonth) + 1;
      const d = new Date(viewYear, viewMonth + 1, nextDay);
      cells.push({ iso: toIsoDate(d), day: nextDay, inCurrentMonth: false });
    }

    return cells;
  }, [viewYear, viewMonth]);

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const displayLabel = formatDisplayDate(value);

  return (
    <div ref={containerRef} className="relative w-full">
      <div
        className={`h-10 w-full rounded-xl border px-3.5 text-[13px] flex items-center justify-between gap-2 transition ${
          open
            ? "border-[#FE6E3C] bg-white ring-2 ring-[#FE6E3C]/15"
            : "border-neutral-200 bg-neutral-50/70 hover:border-neutral-300 hover:bg-white"
        }`}
      >
        <button
          type="button"
          aria-label={ariaLabel ?? placeholder}
          aria-expanded={open}
          onClick={handleToggleOpen}
          className="flex-1 min-w-0 h-full text-left flex items-center cursor-pointer"
        >
          <span
            className={`truncate font-medium ${displayLabel ? "text-[#151415]" : "text-neutral-400"}`}
          >
            {displayLabel || placeholder}
          </span>
        </button>

        <div className="flex items-center gap-1 shrink-0">
          {value && (
            <button
              type="button"
              aria-label="Limpiar fecha"
              title="Limpiar fecha"
              onClick={(e) => {
                e.stopPropagation();
                onChange("");
              }}
              className="h-6 w-6 rounded-full hover:bg-neutral-200/70 flex items-center justify-center text-neutral-400 hover:text-[#151415] transition cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="button"
            aria-label="Abrir calendario"
            onClick={handleToggleOpen}
            className={`h-6 w-6 rounded-lg flex items-center justify-center transition cursor-pointer ${
              open ? "text-[#FE6E3C]" : "text-neutral-500 hover:text-[#151415]"
            }`}
          >
            <Calendar className="h-4 w-4" />
          </button>
        </div>
      </div>

      {open && (
        <div className="absolute left-0 sm:left-auto sm:right-0 z-50 mt-2 w-[292px] rounded-2xl border border-neutral-200/90 bg-white p-4 shadow-[0_18px_48px_rgba(0,0,0,0.14)]">
          {/* Header mes y año */}
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-[13.5px] font-bold text-[#151415]">
              {MONTHS_ES[viewMonth]} {viewYear}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={goPrevMonth}
                aria-label="Mes anterior"
                className="h-7 w-7 rounded-lg border border-neutral-200/80 hover:bg-neutral-100 flex items-center justify-center text-neutral-600 transition cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={goNextMonth}
                aria-label="Mes siguiente"
                className="h-7 w-7 rounded-lg border border-neutral-200/80 hover:bg-neutral-100 flex items-center justify-center text-neutral-600 transition cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Días de la semana */}
          <div className="grid grid-cols-7 gap-1 mb-1.5 text-center">
            {WEEKDAYS_ES.map((dayName) => (
              <span
                key={dayName}
                className="text-[11px] font-bold uppercase tracking-wide text-neutral-400 py-1"
              >
                {dayName}
              </span>
            ))}
          </div>

          {/* Celdas de días */}
          <div className="grid grid-cols-7 gap-1">
            {calendarCells.map((cell) => {
              const isSelected = value === cell.iso;
              const isToday = todayIso === cell.iso;

              return (
                <button
                  key={cell.iso}
                  type="button"
                  onClick={() => {
                    onChange(cell.iso);
                    setOpen(false);
                  }}
                  className={`h-8 w-8 mx-auto rounded-lg text-[12.5px] font-medium flex items-center justify-center transition cursor-pointer ${
                    isSelected
                      ? "bg-[#FE6E3C] text-white font-bold shadow-[0_4px_12px_rgba(254,110,60,0.35)]"
                      : isToday
                        ? "border border-[#FE6E3C]/60 text-[#FE6E3C] font-bold hover:bg-[#FE6E3C]/10"
                        : cell.inCurrentMonth
                          ? "text-[#151415] hover:bg-neutral-100"
                          : "text-neutral-300 hover:bg-neutral-50 hover:text-neutral-500"
                  }`}
                >
                  {cell.day}
                </button>
              );
            })}
          </div>

          {/* Pie de acciones */}
          <div className="mt-3 pt-2.5 border-t border-neutral-100 flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                onChange("");
                setOpen(false);
              }}
              className="rounded-lg px-2.5 py-1 text-[12px] font-semibold text-neutral-500 hover:bg-neutral-100 hover:text-[#151415] transition cursor-pointer"
            >
              Borrar
            </button>
            <button
              type="button"
              onClick={() => {
                onChange(todayIso);
                setOpen(false);
              }}
              className="rounded-lg px-2.5 py-1 text-[12px] font-semibold text-[#FE6E3C] hover:bg-[#FE6E3C]/10 transition cursor-pointer"
            >
              Hoy
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
