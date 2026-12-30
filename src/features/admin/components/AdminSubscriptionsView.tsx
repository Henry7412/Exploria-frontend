"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, CheckCircle2, Clock, CreditCard, RefreshCw, XCircle } from "lucide-react";
import { getErrorMessage } from "@/shared/lib/errors";
import { formatPricePEN } from "@/shared/lib/format";
import {
  cancelAdminSubscription,
  listAdminSubscriptions,
  markSubscriptionPaid,
} from "@/features/admin/api/admin.api";
import {
  formatPlanLabel,
  formatSubscriptionStatus,
} from "@/features/admin/helpers/admin.labels";
import type { AdminSubscriptionRow } from "@/features/admin/types/admin.types";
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

function paymentBadge(payment: AdminSubscriptionRow["subscription"]["payment"]) {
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

type PendingSubscriptionAction = {
  type: "approve" | "cancel";
  row: AdminSubscriptionRow;
};

export default function AdminSubscriptionsView() {
  const [items, setItems] = useState<AdminSubscriptionRow[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const pageSize = 10;

  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingSubscriptionAction | null>(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await listAdminSubscriptions(page, pageSize);
      setItems(res.items);
      setTotal(res.pagination.total);
    } catch (e: unknown) {
      setError(getErrorMessage(e, "No se pudieron cargar las suscripciones."));
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleConfirmAction = async () => {
    if (!pendingAction) return;
    const { type, row } = pendingAction;
    const id = row.subscription.subscriptionId;
    if (!id) return;

    try {
      setBusyId(id);
      setError(null);
      setFeedback(null);

      if (type === "approve") {
        await markSubscriptionPaid(id);
        setFeedback(`Suscripción #${row.subscription.orderCode ?? ""} aprobada y activada.`);
      } else {
        await cancelAdminSubscription(id);
        setFeedback(`Suscripción #${row.subscription.orderCode ?? ""} cancelada.`);
      }

      setPendingAction(null);
      await load();
    } catch (e: unknown) {
      setError(
        getErrorMessage(
          e,
          type === "approve"
            ? "No se pudo aprobar la suscripción."
            : "No se pudo cancelar la suscripción."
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

  const pendingSubs = items.filter(
    (r) => !r.subscription.payment || r.subscription.payment === "REQUESTED"
  ).length;
  const paidSubs = items.filter((r) => r.subscription.payment === "PAID").length;
  const canceledSubs = items.filter((r) => r.subscription.payment === "CANCELED").length;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-[13.5px] text-neutral-600">
          Gestiona las solicitudes de planes de suscripción, aprueba pagos o cancela órdenes.
        </p>

        <button
          type="button"
          onClick={() => void load()}
          disabled={loading}
          className="h-9 px-3.5 rounded-xl border border-neutral-200 bg-white text-[13px] font-semibold text-[#151415] inline-flex items-center gap-1.5 hover:bg-neutral-50 disabled:opacity-50 cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Actualizar</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <AdminStatCard
          label="Total solicitudes"
          value={total}
          hint="Suscripciones registradas"
          icon={CreditCard}
          tone="neutral"
        />
        <AdminStatCard
          label="Pendientes"
          value={pendingSubs}
          hint="Por revisar"
          icon={Clock}
          tone="warning"
        />
        <AdminStatCard
          label="Pagadas"
          value={paidSubs}
          hint="Aprobadas"
          icon={CheckCircle2}
          tone="success"
        />
        <AdminStatCard
          label="Canceladas"
          value={canceledSubs}
          hint="Anuladas"
          icon={XCircle}
          tone="danger"
        />
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-red-700">
          {error}
        </div>
      )}

      <AdminToast message={feedback} variant="success" onClose={() => setFeedback(null)} />

      <div className="rounded-2xl border border-neutral-200/80 bg-white overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-neutral-200/80 bg-neutral-50/70 text-[11.5px] font-bold uppercase tracking-wider text-neutral-500">
                <th className="py-3 px-4">Orden</th>
                <th className="py-3 px-4">Usuario</th>
                <th className="py-3 px-4">Plan</th>
                <th className="py-3 px-4">Monto</th>
                <th className="py-3 px-4">Pago</th>
                <th className="py-3 px-4">Vigencia</th>
                <th className="py-3 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 text-[13px]">
              {loading ? (
                Array.from({ length: 5 }).map((_, idx) => (
                  <tr key={idx}>
                    <td colSpan={7} className="py-4 px-4">
                      <div className="h-5 w-full rounded-lg bg-neutral-100 animate-pulse" />
                    </td>
                  </tr>
                ))
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 px-4 text-center text-neutral-500">
                    No hay suscripciones registradas todavía.
                  </td>
                </tr>
              ) : (
                items.map((row, idx) => {
                  const id = row.subscription.subscriptionId || `${row.user._id}_${idx}`;
                  const isPending =
                    row.subscription.payment === "REQUESTED" || !row.subscription.payment;
                  const isBusy = busyId === row.subscription.subscriptionId;
                  const statusLabel = formatSubscriptionStatus(row.subscription.status);

                  return (
                    <tr key={id} className="hover:bg-neutral-50/60 transition">
                      <td className="py-3.5 px-4 font-mono text-[12.5px] font-semibold text-[#151415]">
                        #{row.subscription.orderCode || "—"}
                      </td>
                      <td className="py-3.5 px-4 font-medium text-[#151415]">
                        {`${row.user?.names ?? ""} ${row.user?.lastNames ?? ""}`.trim() || "—"}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-[#151415]">
                            {formatPlanLabel(row.plan)}
                          </span>
                          {statusLabel && (
                            <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[11px] font-medium text-neutral-600">
                              {statusLabel}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-[#151415]">
                        {row.subscription.amount > 0 ? formatPricePEN(row.subscription.amount) : "Gratis"}
                      </td>
                      <td className="py-3.5 px-4">{paymentBadge(row.subscription.payment)}</td>
                      <td className="py-3.5 px-4 text-neutral-600 text-[12px] whitespace-nowrap">
                        {formatDate(row.subscription.startDate)} →{" "}
                        {formatDate(row.subscription.endDate)}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center justify-end gap-1.5">
                          {isPending && row.subscription.subscriptionId ? (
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
                })
              )}
            </tbody>
          </table>
        </div>

        <AdminPagination
          page={page}
          pageSize={pageSize}
          total={total}
          loading={loading}
          onPageChange={setPage}
        />
      </div>

      <AdminConfirmModal
        open={Boolean(pendingAction)}
        variant={pendingAction?.type === "approve" ? "success" : "danger"}
        title={
          pendingAction?.type === "approve" ? "Aprobar suscripción" : "Cancelar suscripción"
        }
        description={
          pendingAction?.type === "approve"
            ? `Se activará ${formatPlanLabel(pendingAction.row.plan)} para ${pendingUserName} (orden #${pendingAction.row.subscription.orderCode ?? "—"}).`
            : `¿Seguro que deseas cancelar la solicitud de ${formatPlanLabel(pendingAction?.row.plan)} de ${pendingUserName}?`
        }
        confirmLabel={pendingAction?.type === "approve" ? "Aprobar pago" : "Cancelar suscripción"}
        loading={Boolean(busyId)}
        onConfirm={() => void handleConfirmAction()}
        onCancel={() => setPendingAction(null)}
      />
    </div>
  );
}
