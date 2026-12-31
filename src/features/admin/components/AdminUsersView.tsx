"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  Coins,
  RefreshCw,
  Search,
  Shield,
  ShieldCheck,
  UserCheck,
  Users,
  UserX,
  X,
  Zap,
} from "lucide-react";
import {
  adminUsersQueryOptions,
  useGrantUserCreditsMutation,
  useUpdateUserRoleMutation,
  useUpdateUserStatusMutation,
} from "@/features/admin/queries/admin.queries";
import { useAuth } from "@/features/auth";
import { useCredits } from "@/features/credits";
import { useDebounce } from "@/shared/hooks/useDebounce";
import { getErrorMessage } from "@/shared/lib/errors";
import { formatRoleLabel } from "@/features/admin/helpers/admin.labels";
import type { AdminUserRow } from "@/features/admin/types/admin.types";
import QueryState from "@/shared/ui/QueryState";
import AdminConfirmModal from "./AdminConfirmModal";
import AdminPagination from "./AdminPagination";
import AdminSelect, { type AdminSelectOption } from "./AdminSelect";
import AdminStatCard from "./AdminStatCard";
import AdminToast from "./AdminToast";

const ROLE_FILTER_OPTIONS: AdminSelectOption<"" | "USER" | "ADMIN">[] = [
  { value: "", label: "Todos los roles" },
  { value: "ADMIN", label: "Administradores" },
  { value: "USER", label: "Usuarios" },
];

const STATUS_FILTER_OPTIONS: AdminSelectOption<"" | "true" | "false">[] = [
  { value: "", label: "Todos los estados" },
  { value: "true", label: "Activos" },
  { value: "false", label: "Inactivos" },
];

function formatDate(iso?: string): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

type PendingUserAction =
  | { type: "role"; row: AdminUserRow; nextRole: "USER" | "ADMIN" }
  | { type: "status"; row: AdminUserRow; nextActive: boolean };

export default function AdminUsersView() {
  const { user: currentUser } = useAuth();
  const { refreshCredits } = useCredits();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const pageSize = 10;

  const parsedPage = Number(searchParams.get("page") ?? "1");
  const page = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const urlSearch = searchParams.get("search") ?? "";
  const rawRole = searchParams.get("role");
  const roleFilter: "" | "USER" | "ADMIN" =
    rawRole === "USER" || rawRole === "ADMIN" ? rawRole : "";
  const rawActive = searchParams.get("active");
  const activeFilter: "" | "true" | "false" =
    rawActive === "true" || rawActive === "false" ? rawActive : "";

  const [searchInput, setSearchInput] = useState(urlSearch);
  const debouncedSearch = useDebounce(searchInput, 300);

  const updateUrlParams = useCallback(
    (patch: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(patch)) {
        if (!value) params.delete(key);
        else params.set(key, value);
      }
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  // Sincroniza el término de búsqueda con debounce hacia la URL (?search=...)
  useEffect(() => {
    const trimmed = debouncedSearch.trim();
    if (trimmed === urlSearch) return;
    updateUrlParams({ search: trimmed || null, page: null });
  }, [debouncedSearch, urlSearch, updateUrlParams]);

  const query = useQuery(
    adminUsersQueryOptions({
      page,
      pageSize,
      search: debouncedSearch,
      role: roleFilter,
      active: activeFilter,
    })
  );

  const updateRoleMutation = useUpdateUserRoleMutation();
  const updateStatusMutation = useUpdateUserStatusMutation();
  const grantCreditsMutation = useGrantUserCreditsMutation();

  const items = query.data?.items ?? [];
  const total = query.data?.pagination.total ?? 0;
  const loading = query.isPending;
  const refreshing = query.isFetching;

  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingUserAction | null>(null);

  const [grantTarget, setGrantTarget] = useState<AdminUserRow | null>(null);
  const [grantQty, setGrantQty] = useState("20");
  const [granting, setGranting] = useState(false);

  const handleConfirmUserAction = async () => {
    if (!pendingAction) return;
    const { row } = pendingAction;

    try {
      setBusyId(row._id);
      setError(null);
      setFeedback(null);

      if (pendingAction.type === "role") {
        await updateRoleMutation.mutateAsync({
          userId: row._id,
          role: pendingAction.nextRole,
        });
        setFeedback(`Rol actualizado a ${formatRoleLabel(pendingAction.nextRole)}.`);
      } else {
        await updateStatusMutation.mutateAsync({
          userId: row._id,
          active: pendingAction.nextActive,
        });
        setFeedback(pendingAction.nextActive ? "Usuario reactivado." : "Usuario desactivado.");
      }

      setPendingAction(null);
    } catch (e: unknown) {
      setError(
        getErrorMessage(
          e,
          pendingAction.type === "role"
            ? "No se pudo cambiar el rol."
            : "No se pudo cambiar el estado."
        )
      );
      setPendingAction(null);
    } finally {
      setBusyId(null);
    }
  };

  const handleGrantSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!grantTarget) return;

    const qty = Number(grantQty);
    if (!Number.isInteger(qty) || qty < 1 || qty > 10000) {
      setError("Ingresa una cantidad entera entre 1 y 10,000 créditos.");
      return;
    }

    try {
      setGranting(true);
      setError(null);
      setFeedback(null);
      const res = await grantCreditsMutation.mutateAsync({
        userId: grantTarget._id,
        quantity: qty,
      });
      setFeedback(
        `Se acreditaron +${res.quantity} créditos a ${grantTarget.names}. Saldo actual: ${res.availableCredits}.`
      );
      setGrantTarget(null);
      setGrantQty("20");
      if (currentUser?.username && currentUser.username === grantTarget.username) {
        void refreshCredits();
      }
    } catch (e: unknown) {
      setError(getErrorMessage(e, "No se pudieron otorgar los créditos."));
    } finally {
      setGranting(false);
    }
  };

  const pendingFullName = pendingAction
    ? `${pendingAction.row.names} ${pendingAction.row.lastNames}`.trim() || "este usuario"
    : "";

  const adminCount = items.filter((u) => u.role === "ADMIN").length;
  const activeCount = items.filter((u) => u.active).length;
  const totalCreditsVisible = items.reduce((acc, u) => acc + (u.availableCredits || 0), 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-[13.5px] text-neutral-600">
            Administra cuentas, roles, estado de acceso y saldo de créditos en tiempo real.
          </p>
        </div>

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

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <AdminStatCard
          label="Total usuarios"
          value={total}
          hint="Cuentas registradas"
          icon={Users}
          tone="neutral"
        />
        <AdminStatCard
          label="Cuentas activas"
          value={activeCount}
          hint="En esta página"
          icon={UserCheck}
          tone="success"
        />
        <AdminStatCard
          label="Administradores"
          value={adminCount}
          hint="Con acceso al panel"
          icon={ShieldCheck}
          tone="accent"
        />
        <AdminStatCard
          label="Créditos activos"
          value={totalCreditsVisible}
          hint="Saldo disponible visible"
          icon={Zap}
          tone="warning"
        />
      </div>

      {/* Filtros */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 rounded-2xl border border-neutral-200/80 bg-white p-4 shadow-xs">
        <div className="md:col-span-6 relative">
          <Search className="h-4 w-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Buscar por nombre, @usuario o correo..."
            className="h-10 w-full rounded-xl border border-neutral-200 bg-neutral-50/70 pl-9 pr-3 text-[13px] text-[#151415] outline-none focus:border-[#FE6E3C] focus:bg-white transition"
          />
        </div>

        <div className="md:col-span-3">
          <AdminSelect
            value={roleFilter}
            options={ROLE_FILTER_OPTIONS}
            ariaLabel="Filtrar por rol"
            onChange={(next) => updateUrlParams({ role: next || null, page: null })}
          />
        </div>

        <div className="md:col-span-3">
          <AdminSelect
            value={activeFilter}
            options={STATUS_FILTER_OPTIONS}
            ariaLabel="Filtrar por estado"
            onChange={(next) => updateUrlParams({ active: next || null, page: null })}
          />
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-red-700">
          {error}
        </div>
      )}

      <AdminToast message={feedback} variant="success" onClose={() => setFeedback(null)} />

      {/* Tabla */}
      <div
        className={`rounded-2xl border border-neutral-200/80 bg-white overflow-hidden shadow-xs transition-opacity ${
          query.isPlaceholderData ? "opacity-65" : "opacity-100"
        }`}
      >
        <QueryState
          query={query}
          isEmpty={(data) => data.items.length === 0}
          emptyTitle="Sin usuarios coincidentes"
          emptySubtitle="No se encontraron usuarios con esos filtros."
          errorFallbackMessage="No se pudieron cargar los usuarios."
        >
          {(data) => (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-neutral-200/80 bg-neutral-50/70 text-[11.5px] font-bold uppercase tracking-wider text-neutral-500">
                    <th className="py-3 px-4">Usuario</th>
                    <th className="py-3 px-4">Rol</th>
                    <th className="py-3 px-4">Créditos</th>
                    <th className="py-3 px-4">Estado</th>
                    <th className="py-3 px-4">Registro</th>
                    <th className="py-3 px-4 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 text-[13px]">
                  {data.items.map((row) => {
                    const isSelf =
                      Boolean(currentUser?.username) && currentUser?.username === row.username;
                    const isBusy = busyId === row._id;

                  return (
                    <tr key={row._id} className="hover:bg-neutral-50/60 transition">
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-[#151415]">
                          {`${row.names} ${row.lastNames}`.trim() || "Sin nombre"}
                          {isSelf && (
                            <span className="ml-1.5 rounded-full bg-neutral-100 px-2 py-0.5 text-[10.5px] font-semibold text-neutral-600">
                              Tú
                            </span>
                          )}
                        </div>
                        <div className="text-[12px] text-neutral-500">
                          {row.username ? `@${row.username}` : "Sin usuario"}
                          {row.email ? ` · ${row.email}` : ""}
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold ${
                            row.role === "ADMIN"
                              ? "bg-[#FE6E3C]/12 text-[#FE6E3C]"
                              : "bg-neutral-100 text-neutral-700"
                          }`}
                        >
                          {row.role === "ADMIN" ? (
                            <ShieldCheck className="h-3 w-3" />
                          ) : (
                            <Shield className="h-3 w-3" />
                          )}
                          {formatRoleLabel(row.role)}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="inline-flex items-center gap-1 font-semibold text-[#151415]">
                          <Zap className="h-3.5 w-3.5 text-amber-500" />
                          <span>{row.availableCredits}</span>
                        </div>
                        {row.pendingCredits > 0 && (
                          <div className="text-[11px] text-amber-600">
                            +{row.pendingCredits} pendientes
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold ${
                            row.active
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-red-50 text-red-700 border border-red-200"
                          }`}
                        >
                          {row.active ? "Activo" : "Inactivo"}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-neutral-600 whitespace-nowrap">
                        {formatDate(row.createdAt)}
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex items-center justify-end gap-1.5 flex-wrap">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => {
                              setError(null);
                              setGrantTarget(row);
                              setGrantQty("20");
                            }}
                            title="Otorgar créditos manuales"
                            className="h-8 px-2.5 rounded-lg border border-neutral-200 bg-white text-[12px] font-semibold text-[#151415] inline-flex items-center gap-1 hover:border-[#FE6E3C] hover:text-[#FE6E3C] disabled:opacity-50 cursor-pointer transition"
                          >
                            <Coins className="h-3.5 w-3.5" />
                            <span>Créditos</span>
                          </button>

                          <button
                            type="button"
                            disabled={isBusy || isSelf}
                            onClick={() =>
                              setPendingAction({
                                type: "role",
                                row,
                                nextRole: row.role === "ADMIN" ? "USER" : "ADMIN",
                              })
                            }
                            title={
                              isSelf
                                ? "No puedes modificar tu propio rol"
                                : row.role === "ADMIN"
                                  ? "Cambiar a Usuario"
                                  : "Promover a Administrador"
                            }
                            className="h-8 px-2.5 rounded-lg border border-neutral-200 bg-white text-[12px] font-medium text-neutral-700 hover:bg-neutral-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition"
                          >
                            {row.role === "ADMIN" ? "Hacer Usuario" : "Hacer Admin"}
                          </button>

                          <button
                            type="button"
                            disabled={isBusy || isSelf}
                            onClick={() =>
                              setPendingAction({
                                type: "status",
                                row,
                                nextActive: !row.active,
                              })
                            }
                            title={
                              isSelf
                                ? "No puedes desactivar tu propia cuenta"
                                : row.active
                                  ? "Desactivar cuenta"
                                  : "Reactivar cuenta"
                            }
                            className={`h-8 w-8 rounded-lg border inline-flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition ${
                              row.active
                                ? "border-red-200 text-red-600 hover:bg-red-50"
                                : "border-emerald-200 text-emerald-600 hover:bg-emerald-50"
                            }`}
                          >
                            {row.active ? (
                              <UserX className="h-3.5 w-3.5" />
                            ) : (
                              <UserCheck className="h-3.5 w-3.5" />
                            )}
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
          onPageChange={(nextPage) =>
            updateUrlParams({ page: nextPage <= 1 ? null : String(nextPage) })
          }
        />
      </div>

      {/* Modal confirmación rol / estado */}
      <AdminConfirmModal
        open={Boolean(pendingAction)}
        variant={
          pendingAction?.type === "status"
            ? pendingAction.nextActive
              ? "success"
              : "danger"
            : "warning"
        }
        title={
          pendingAction?.type === "role"
            ? "Cambiar rol de usuario"
            : pendingAction?.nextActive
              ? "Reactivar cuenta"
              : "Desactivar cuenta"
        }
        description={
          pendingAction?.type === "role"
            ? `¿Deseas cambiar el rol de ${pendingFullName} a ${formatRoleLabel(pendingAction.nextRole)}?`
            : pendingAction?.nextActive
              ? `¿Deseas reactivar la cuenta de ${pendingFullName}? Podrá volver a iniciar sesión.`
              : `¿Seguro que deseas desactivar la cuenta de ${pendingFullName}? No podrá iniciar sesión hasta reactivarla.`
        }
        confirmLabel={
          pendingAction?.type === "role"
            ? "Confirmar rol"
            : pendingAction?.nextActive
              ? "Reactivar"
              : "Desactivar"
        }
        loading={Boolean(busyId)}
        onConfirm={() => void handleConfirmUserAction()}
        onCancel={() => setPendingAction(null)}
      />

      {/* Modal Otorgar Créditos */}
      {grantTarget && (
        <div
          className="fixed inset-0 z-[140] flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs"
          onClick={() => {
            if (!granting) setGrantTarget(null);
          }}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white border border-neutral-200 p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="text-[16px] font-extrabold text-[#151415]">
                  Otorgar créditos manuales
                </h2>
                <p className="text-[12.5px] text-neutral-500">
                  {grantTarget.names} {grantTarget.lastNames} (
                  {grantTarget.username ? `@${grantTarget.username}` : grantTarget.email})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setGrantTarget(null)}
                aria-label="Cerrar modal"
                className="h-8 w-8 rounded-lg hover:bg-neutral-100 flex items-center justify-center text-neutral-500 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={(e) => void handleGrantSubmit(e)} className="space-y-4">
              <div>
                <label className="block text-[12px] font-semibold text-neutral-700 mb-1.5">
                  Cantidad de créditos a acreditar
                </label>
                <input
                  type="number"
                  min={1}
                  max={10000}
                  required
                  value={grantQty}
                  onChange={(e) => setGrantQty(e.target.value)}
                  className="h-10 w-full rounded-xl border border-neutral-200 px-3.5 text-[14px] font-semibold text-[#151415] outline-none focus:border-[#FE6E3C]"
                />
                <div className="mt-2 flex gap-2">
                  {[10, 20, 50, 100].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setGrantQty(String(preset))}
                      className="rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-[11.5px] font-semibold text-neutral-700 hover:border-[#FE6E3C] hover:text-[#FE6E3C] cursor-pointer transition"
                    >
                      +{preset}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setGrantTarget(null)}
                  className="h-9 px-4 rounded-xl border border-neutral-200 text-[13px] font-semibold text-neutral-600 hover:bg-neutral-50 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={granting}
                  className="h-9 px-4 rounded-xl bg-[#FE6E3C] text-white text-[13px] font-semibold hover:opacity-95 disabled:opacity-50 cursor-pointer"
                >
                  {granting ? "Acreditando..." : "Acreditar créditos"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
