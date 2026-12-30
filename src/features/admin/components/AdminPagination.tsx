"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

type AdminPaginationProps = {
  page: number;
  pageSize: number;
  total: number;
  loading?: boolean;
  onPageChange: (nextPage: number) => void;
};

export default function AdminPagination({
  page,
  pageSize,
  total,
  loading = false,
  onPageChange,
}: AdminPaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const start = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(total, page * pageSize);

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-neutral-200/80 bg-neutral-50/60 text-[12.5px] text-neutral-600">
      <span>
        Mostrando <strong className="text-[#151415]">{start}–{end}</strong> de{" "}
        <strong className="text-[#151415]">{total}</strong>
      </span>

      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={loading || page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="h-8 px-3 rounded-lg border border-neutral-200 bg-white text-[#151415] font-medium inline-flex items-center gap-1 hover:bg-neutral-100 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer transition"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          <span>Anterior</span>
        </button>

        <span className="px-2 font-semibold text-[#151415]">
          {page} / {totalPages}
        </span>

        <button
          type="button"
          disabled={loading || page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="h-8 px-3 rounded-lg border border-neutral-200 bg-white text-[#151415] font-medium inline-flex items-center gap-1 hover:bg-neutral-100 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer transition"
        >
          <span>Siguiente</span>
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
