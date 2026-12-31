"use client";

import { useCallback, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  CheckCircle2,
  Package,
  Pause,
  PauseCircle,
  Pencil,
  Play,
  Plus,
  RefreshCw,
  Trash2,
  X,
  Zap,
} from "lucide-react";
import {
  adminPackagesQueryOptions,
  useDeletePackageMutation,
  useSavePackageMutation,
  useTogglePackageMutation,
} from "@/features/admin/queries/admin.queries";
import { getErrorMessage } from "@/shared/lib/errors";
import {
  formatCurrencyAmount,
  formatPackageLabel,
} from "@/features/admin/helpers/admin.labels";
import type { AdminPackageRow, CoinType } from "@/features/admin/types/admin.types";
import QueryState from "@/shared/ui/QueryState";
import AdminConfirmModal from "./AdminConfirmModal";
import AdminPagination from "./AdminPagination";
import AdminSelect, { type AdminSelectOption } from "./AdminSelect";
import AdminStatCard from "./AdminStatCard";
import AdminToast from "./AdminToast";

const COIN_OPTIONS: AdminSelectOption<CoinType>[] = [
  { value: "PEN", label: "Soles (S/)" },
  { value: "USD", label: "Dólares (US$)" },
  { value: "EUR", label: "Euros (€)" },
];

type PackageFormState = {
  name: string;
  credits: string;
  amount: string;
  coin: CoinType;
};

const EMPTY_FORM: PackageFormState = {
  name: "",
  credits: "50",
  amount: "10",
  coin: "PEN",
};

export default function AdminPackagesView() {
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

  const query = useQuery(adminPackagesQueryOptions(page, pageSize));
  const saveMutation = useSavePackageMutation();
  const toggleMutation = useTogglePackageMutation();
  const deleteMutation = useDeletePackageMutation();

  const items = query.data?.items ?? [];
  const total = query.data?.pagination.total ?? 0;
  const loading = query.isPending;
  const refreshing = query.isFetching;

  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminPackageRow | null>(null);
  const [form, setForm] = useState<PackageFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<AdminPackageRow | null>(null);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (pkg: AdminPackageRow) => {
    setEditing(pkg);
    setForm({
      name: formatPackageLabel(pkg.name),
      credits: String(pkg.credits),
      amount: String(pkg.amount),
      coin: pkg.coin || "PEN",
    });
    setError(null);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = form.name.trim();
    const credits = Number(form.credits);
    const amount = Number(form.amount);

    if (!name) {
      setError("Ingresa un nombre para el paquete.");
      return;
    }
    if (!Number.isFinite(credits) || credits < 1) {
      setError("Ingresa una cantidad válida de créditos.");
      return;
    }
    if (!Number.isFinite(amount) || amount < 0) {
      setError("Ingresa un monto válido.");
      return;
    }

    try {
      setSaving(true);
      setError(null);
      setFeedback(null);
      const payload = { name, credits, amount, coin: form.coin };
      await saveMutation.mutateAsync({ packageId: editing?._id, payload });
      setFeedback(
        editing ? `Paquete "${name}" actualizado.` : `Paquete "${name}" creado correctamente.`
      );
      setModalOpen(false);
    } catch (e: unknown) {
      setError(getErrorMessage(e, "No se pudo guardar el paquete."));
    } finally {
      setSaving(false);
    }
  };

  const handleToggleDisable = async (pkg: AdminPackageRow) => {
    try {
      setBusyId(pkg._id);
      setError(null);
      setFeedback(null);
      await toggleMutation.mutateAsync({ packageId: pkg._id, disable: !pkg.disable });
      const label = formatPackageLabel(pkg.name);
      setFeedback(
        pkg.disable ? `Paquete "${label}" habilitado.` : `Paquete "${label}" pausado.`
      );
    } catch (e: unknown) {
      setError(getErrorMessage(e, "No se pudo actualizar el estado del paquete."));
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;

    try {
      setBusyId(deleteTarget._id);
      setError(null);
      setFeedback(null);
      await deleteMutation.mutateAsync(deleteTarget._id);
      setFeedback(`Paquete "${formatPackageLabel(deleteTarget.name)}" eliminado.`);
      setDeleteTarget(null);
    } catch (e: unknown) {
      setError(getErrorMessage(e, "No se pudo eliminar el paquete."));
      setDeleteTarget(null);
    } finally {
      setBusyId(null);
    }
  };

  const visibleCount = items.filter((p) => !p.disable).length;
  const pausedCount = items.filter((p) => p.disable).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-[13.5px] text-neutral-600">
          Crea, edita o pausa los paquetes de créditos visibles en el landing público.
        </p>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => void query.refetch()}
            disabled={refreshing}
            className="h-9 px-3 rounded-xl border border-neutral-200 bg-white text-[13px] font-semibold text-[#151415] inline-flex items-center gap-1.5 hover:bg-neutral-50 disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
            <span>Actualizar</span>
          </button>

          <button
            type="button"
            onClick={openCreate}
            className="h-9 px-4 rounded-xl bg-[#FE6E3C] text-white text-[13px] font-semibold inline-flex items-center gap-1.5 hover:opacity-95 cursor-pointer shadow-xs"
          >
            <Plus className="h-4 w-4" />
            <span>Nuevo paquete</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <AdminStatCard
          label="Total paquetes"
          value={total}
          hint="Catálogo configurado"
          icon={Package}
          tone="neutral"
        />
        <AdminStatCard
          label="Visibles en landing"
          value={visibleCount}
          hint="Disponibles para compra"
          icon={CheckCircle2}
          tone="success"
        />
        <AdminStatCard
          label="Pausados"
          value={pausedCount}
          hint="Ocultos temporalmente"
          icon={PauseCircle}
          tone="warning"
        />
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-red-700">
          {error}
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
          emptyTitle="Sin paquetes"
          emptySubtitle="No hay paquetes creados. Crea el primero con el botón superior."
          errorFallbackMessage="No se pudieron cargar los paquetes."
        >
          {(data) => (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-neutral-200/80 bg-neutral-50/70 text-[11.5px] font-bold uppercase tracking-wider text-neutral-500">
                    <th className="py-3 px-4">Nombre</th>
                    <th className="py-3 px-4">Créditos</th>
                    <th className="py-3 px-4">Precio</th>
                    <th className="py-3 px-4">Estado</th>
                    <th className="py-3 px-4 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 text-[13px]">
                  {data.items.map((pkg) => {
                    const isBusy = busyId === pkg._id;

                    return (
                      <tr key={pkg._id} className="hover:bg-neutral-50/60 transition">
                        <td className="py-3.5 px-4 font-semibold text-[#151415]">
                          {formatPackageLabel(pkg.name)}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="inline-flex items-center gap-1 font-semibold text-[#151415]">
                            <Zap className="h-3.5 w-3.5 text-amber-500" />
                            {pkg.credits}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-[#151415]">
                          {formatCurrencyAmount(pkg.amount, pkg.coin)}
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold ${
                              pkg.disable
                                ? "border border-neutral-200 bg-neutral-100 text-neutral-500"
                                : "border border-emerald-200 bg-emerald-50 text-emerald-700"
                            }`}
                          >
                            {pkg.disable ? "Pausado" : "Visible"}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => openEdit(pkg)}
                              title="Editar paquete"
                              className="h-8 w-8 rounded-lg border border-neutral-200 bg-white text-neutral-700 inline-flex items-center justify-center hover:border-[#FE6E3C] hover:text-[#FE6E3C] disabled:opacity-50 cursor-pointer transition"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>

                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleToggleDisable(pkg)}
                              title={pkg.disable ? "Reanudar paquete" : "Pausar paquete"}
                              aria-label={pkg.disable ? "Reanudar paquete" : "Pausar paquete"}
                              className={`h-8 w-8 rounded-lg border inline-flex items-center justify-center disabled:opacity-50 cursor-pointer transition ${
                                pkg.disable
                                  ? "border-emerald-200 text-emerald-600 hover:bg-emerald-50"
                                  : "border-amber-200 text-amber-600 hover:bg-amber-50"
                              }`}
                            >
                              {pkg.disable ? (
                                <Play className="h-3.5 w-3.5" />
                              ) : (
                                <Pause className="h-3.5 w-3.5" />
                              )}
                            </button>

                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => setDeleteTarget(pkg)}
                              title="Eliminar paquete"
                              className="h-8 w-8 rounded-lg border border-red-200 text-red-600 inline-flex items-center justify-center hover:bg-red-50 disabled:opacity-50 cursor-pointer transition"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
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

      {/* Modal confirmar eliminación */}
      <AdminConfirmModal
        open={Boolean(deleteTarget)}
        variant="danger"
        title="Eliminar paquete"
        description={`¿Seguro que deseas eliminar el paquete "${formatPackageLabel(deleteTarget?.name)}"? Dejará de mostrarse en el landing.`}
        confirmLabel="Eliminar"
        loading={Boolean(busyId)}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />

      {/* Modal Crear / Editar */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-[140] flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs"
          onClick={() => {
            if (!saving) setModalOpen(false);
          }}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white border border-neutral-200 p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 mb-4">
              <h2 className="text-[16px] font-extrabold text-[#151415]">
                {editing ? "Editar paquete" : "Crear paquete"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Cerrar modal"
                className="h-8 w-8 rounded-lg hover:bg-neutral-100 flex items-center justify-center text-neutral-500 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={(e) => void handleSave(e)} className="space-y-4">
              <div>
                <label className="block text-[12px] font-semibold text-neutral-700 mb-1">
                  Nombre del paquete
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="Ej. Explorador"
                  className="h-10 w-full rounded-xl border border-neutral-200 px-3.5 text-[13.5px] text-[#151415] outline-none focus:border-[#FE6E3C]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-semibold text-neutral-700 mb-1">
                    Créditos
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={form.credits}
                    onChange={(e) => setForm((p) => ({ ...p, credits: e.target.value }))}
                    className="h-10 w-full rounded-xl border border-neutral-200 px-3.5 text-[13.5px] text-[#151415] outline-none focus:border-[#FE6E3C]"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-semibold text-neutral-700 mb-1">
                    Precio
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    required
                    value={form.amount}
                    onChange={(e) => setForm((p) => ({ ...p, amount: e.target.value }))}
                    className="h-10 w-full rounded-xl border border-neutral-200 px-3.5 text-[13.5px] text-[#151415] outline-none focus:border-[#FE6E3C]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-neutral-700 mb-1">
                  Moneda
                </label>
                <AdminSelect
                  value={form.coin}
                  options={COIN_OPTIONS}
                  ariaLabel="Moneda del paquete"
                  onChange={(next) => setForm((p) => ({ ...p, coin: next }))}
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="h-9 px-4 rounded-xl border border-neutral-200 text-[13px] font-semibold text-neutral-600 hover:bg-neutral-50 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="h-9 px-4 rounded-xl bg-[#FE6E3C] text-white text-[13px] font-semibold hover:opacity-95 disabled:opacity-50 cursor-pointer"
                >
                  {saving ? "Guardando..." : editing ? "Guardar cambios" : "Crear paquete"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
