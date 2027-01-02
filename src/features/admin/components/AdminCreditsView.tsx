"use client";

import { useCallback, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Check, CheckCircle2, Clock, Coins, RefreshCw, XCircle, Zap } from "lucide-react";
import {
  adminCreditsQueryOptions,
  useResolveCreditOrderMutation,
} from "@/features/admin/queries/admin.queries";
import { getErrorMessage } from "@/shared/lib/errors";
import { formatPackageLabel } from "@/features/admin/helpers/admin.labels";
import type { AdminCreditOrderRow } from "@/features/admin/types/admin.types";
import QueryState from "@/shared/ui/QueryState";
import AdminConfirmModal from "./AdminConfirmModal";
import AdminPagination from "./AdminPagination";
import AdminStatCard from "./AdminStatCard";
import AdminToast from "./AdminToast";

function formatDate(iso?: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function paymentBadge(payment: AdminCreditOrderRow["credit"]["payment"]) {
  if (payment === "PAID") {
    return (
      <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11.5px] font-semibold text-emerald-700">
        Pagado
      </span>
    );
  }
  if (payment === "CANCELED") {
    return (
      <span className="inline-flex items-center rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-[11.5px] font-semibold text-red-700">
        Cancelado
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11.5px] font-semibold text-amber-700">
      Pendiente
    </span>
  );
}

type PendingCreditAction = {
  type: "approve" | "cancel";
  row: AdminCreditOrderRow;
};

export default function AdminCreditsView() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const pageSize = 10;

  const parsedPage = Number(searchParams.get("page") ?? "1");
  const page = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  const setPage = useCallback(
    (nextPage: number) => {
      const params = new URLSearchParams(searchParams.toString());
      if (nextPage <= 1) params.delete("page");
      else params.set("page", String(nextPage));
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  const query = useQuery(adminCreditsQueryOptions(page, pageSize));
  const resolveMutation = useResolveCreditOrderMutation(page, pageSize);

  const items = query.data?.items ?? [];
  const total = query.data?.pagination.total ?? 0;
  const loading = query.isPending;
  const refreshing = query.isFetching;

  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingCreditAction | null>(null);

  const handleConfirmAction = async () => {
    if (!pendingAction) return;
    const { type, row } = pendingAction;

    try {
      setBusyId(row.credit.creditId);
      setActionError(null);
      setFeedback(null);

      await resolveMutation.mutateAsync({
        creditId: row.credit.creditId,
        action: type,
      });

      setFeedback(
        type === "approve"
          ? `Orden #${row.credit.orderCode} aprobada y créditos activados.`
          : `Orden #${row.credit.orderCode} cancelada.`
      );
      setPendingAction(null);
    } catch (e: unknown) {
      setActionError(
        getErrorMessage(
          e,
          type === "approve" ? "No se pudo aprobar la orden." : "No se pudo cancelar la orden."
        )
      );
      setPendingAction(null);
    } finally {
      setBusyId(null);
    }
  };

  const pendingUserName = pendingAction
    ? `${pendingAction.row.user?.names ?? ""} ${pendingAction.row.user?.lastNames ?? ""}`.trim() ||
      "el usuario"
    : "";

  const pendingOrders = items.filter((r) => !r.credit.payment || r.credit.payment === "REQUESTED").length;
  const paidOrders = items.filter((r) => r.credit.payment === "PAID").length;
  const canceledOrders = items.filter((r) => r.credit.payment === "CANCELED").length;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-[13.5px] text-neutral-600">
          Revisa las solicitudes de compra de paquetes de créditos y confirma o cancela pagos.
        </p>

        <button
          type="button"
          onClick={() => void query.refetch()}
          disabled={refreshing}
          className="h-9 px-3.5 rounded-xl border border-neutral-200 bg-white text-[13px] font-semibold text-[#151415] inline-flex items-center gap-1.5 hover:bg-neutral-50 disabled:opacity-50 cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
          <span>Actualizar</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <AdminStatCard
          label="Total órdenes"
          value={total}
          hint="Historial registrado"
          icon={Coins}
          tone="neutral"
        />
        <AdminStatCard
          label="Pendientes"
          value={pendingOrders}
          hint="Esperando aprobación"
          icon={Clock}
          tone="warning"
        />
        <AdminStatCard
          label="Pagadas"
          value={paidOrders}
          hint="Créditos activados"
          icon={CheckCircle2}
          tone="success"
        />
        <AdminStatCard
          label="Canceladas"
          value={canceledOrders}
          hint="Sin acreditar"
          icon={XCircle}
          tone="danger"
        />
      </div>

      {actionError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-red-700">
          {actionError}
        </div>
      )}

      <AdminToast message={feedback} variant="success" onClose={() => setFeedback(null)} />

      <div
        className={`rounded-2xl border border-neutral-200/80 bg-white overflow-hidden shadow-xs transition-opacity ${
          query.isPlaceholderData ? "opacity-65" : "opacity-100"
        }`}
      >
        <QueryState
          query={query}
          isEmpty={(data) => data.items.length === 0}
          emptyTitle="Sin órdenes de créditos"
          emptySubtitle="No hay órdenes de créditos registradas todavía."
          errorFallbackMessage="No se pudieron cargar las órdenes de créditos."
        >
          {(data) => (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-neutral-200/80 bg-neutral-50/70 text-[11.5px] font-bold uppercase tracking-wider text-neutral-500">
                    <th className="py-3 px-4">Orden</th>
                    <th className="py-3 px-4">Usuario</th>
                    <th className="py-3 px-4">Paquete</th>
                    <th className="py-3 px-4">Créditos</th>
                    <th className="py-3 px-4">Estado</th>
                    <th className="py-3 px-4">Fecha</th>
                    <th className="py-3 px-4 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 text-[13px]">
                  {data.items.map((row) => {
                    const isPending = row.credit.payment === "REQUESTED" || !row.credit.payment;
                    const isBusy = busyId === row.credit.creditId;

                    return (
                      <tr key={row.credit.creditId} className="hover:bg-neutral-50/60 transition">
                        <td className="py-3.5 px-4 font-mono text-[12.5px] font-semibold text-[#151415]">
                          #{row.credit.orderCode || "—"}
                        </td>
                        <td className="py-3.5 px-4 font-medium text-[#151415]">
                          {`${row.user?.names ?? ""} ${row.user?.lastNames ?? ""}`.trim() || "—"}
                        </td>
                        <td className="py-3.5 px-4 text-neutral-700 font-medium">
                          {formatPackageLabel(row.package?.name)}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="inline-flex items-center gap-1 font-semibold text-[#151415]">
                            <Zap className="h-3.5 w-3.5 text-amber-500" />
                            {row.credit.quantity}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">{paymentBadge(row.credit.payment)}</td>
                        <td className="py-3.5 px-4 text-neutral-600 whitespace-nowrap">
                          {formatDate(row.credit.createdAt)}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center justify-end gap-1.5">
                            {isPending ? (
                              <>
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => setPendingAction({ type: "approve", row })}
                                  className="h-8 px-2.5 rounded-lg bg-emerald-600 text-white text-[12px] font-semibold inline-flex items-center gap-1 hover:bg-emerald-700 disabled:opacity-50 cursor-pointer transition"
                                >
                                  <Check className="h-3.5 w-3.5" />
                                  <span>Aprobar</span>
                                </button>
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => setPendingAction({ type: "cancel", row })}
                                  className="h-8 px-2.5 rounded-lg border border-red-200 text-red-600 text-[12px] font-semibold inline-flex items-center gap-1 hover:bg-red-50 disabled:opacity-50 cursor-pointer transition"
                                >
                                  <XCircle className="h-3.5 w-3.5" />
                                  <span>Cancelar</span>
                                </button>
                              </>
                            ) : (
                              <span className="text-[12px] text-neutral-400">Sin acciones</span>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </QueryState>

        <AdminPagination
          page={page}
          pageSize={pageSize}
          total={total}
          loading={loading || refreshing}
          onPageChange={setPage}
        />
      </div>

      <AdminConfirmModal
        open={Boolean(pendingAction)}
        variant={pendingAction?.type === "approve" ? "success" : "danger"}
        title={
          pendingAction?.type === "approve"
            ? "Aprobar orden de créditos"
            : "Cancelar orden de créditos"
        }
        description={
          pendingAction?.type === "approve"
            ? `Se acreditarán ${pendingAction.row.credit.quantity} créditos del paquete ${formatPackageLabel(pendingAction.row.package?.name)} a ${pendingUserName} (orden #${pendingAction.row.credit.orderCode}).`
            : `¿Seguro que deseas cancelar la orden #${pendingAction?.row.credit.orderCode ?? ""} de ${pendingUserName}? Esta acción no acreditará saldo.`
        }
        confirmLabel={pendingAction?.type === "approve" ? "Aprobar pago" : "Cancelar orden"}
        loading={Boolean(busyId)}
        onConfirm={() => void handleConfirmAction()}
        onCancel={() => setPendingAction(null)}
      />
    </div>
  );
}
