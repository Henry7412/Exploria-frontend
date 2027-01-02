import {
  keepPreviousData,
  queryOptions,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import {
  cancelAdminCredit,
  cancelAdminSubscription,
  createAdminPackage,
  deleteAdminPackage,
  getChatMetricsList,
  grantUserCredits,
  listAdminCredits,
  listAdminPackages,
  listAdminSubscriptions,
  listAdminUsers,
  markCreditPaid,
  markSubscriptionPaid,
  toggleDisablePackage,
  updateAdminPackage,
  updateAdminUserRole,
  updateAdminUserStatus,
} from "@/features/admin/api/admin.api";
import type {
  AdminCreditOrderRow,
  AdminPackagePayload,
  PaginationMeta,
} from "@/features/admin/types/admin.types";
import { getMetricsSummary } from "@/features/metrics/api/metrics.api";
import {
  toIsoEndOfDay,
  toIsoStartOfDay,
} from "@/features/metrics/helpers/metrics.helpers";

export type AdminUsersFilters = {
  page: number;
  pageSize: number;
  search: string;
  role: "" | "USER" | "ADMIN";
  active: "" | "true" | "false";
};

export type AdminMetricsFilters = {
  from?: string;
  to?: string;
};

type PagedCredits = {
  items: AdminCreditOrderRow[];
  pagination: PaginationMeta;
};

export const adminKeys = {
  all: ["admin"] as const,
  usersRoot: ["admin", "users"] as const,
  users: (filters: AdminUsersFilters) => ["admin", "users", filters] as const,
  creditsRoot: ["admin", "credits"] as const,
  credits: (page: number, pageSize: number) =>
    ["admin", "credits", { page, pageSize }] as const,
  subscriptionsRoot: ["admin", "subscriptions"] as const,
  subscriptions: (page: number, pageSize: number) =>
    ["admin", "subscriptions", { page, pageSize }] as const,
  packagesRoot: ["admin", "packages"] as const,
  packages: (page: number, pageSize: number) =>
    ["admin", "packages", { page, pageSize }] as const,
  metricsRoot: ["admin", "metrics"] as const,
  metricsSummary: (filters: AdminMetricsFilters) =>
    ["admin", "metrics", "summary", filters] as const,
  metricsLogs: (filters: AdminMetricsFilters) =>
    ["admin", "metrics", "logs", filters] as const,
};

export const adminUsersQueryOptions = (filters: AdminUsersFilters) =>
  queryOptions({
    queryKey: adminKeys.users(filters),
    queryFn: () => listAdminUsers(filters),
    placeholderData: keepPreviousData,
  });

export const adminCreditsQueryOptions = (page: number, pageSize = 10) =>
  queryOptions({
    queryKey: adminKeys.credits(page, pageSize),
    queryFn: () => listAdminCredits(page, pageSize),
    placeholderData: keepPreviousData,
  });

export const adminSubscriptionsQueryOptions = (page: number, pageSize = 10) =>
  queryOptions({
    queryKey: adminKeys.subscriptions(page, pageSize),
    queryFn: () => listAdminSubscriptions(page, pageSize),
    placeholderData: keepPreviousData,
  });

export const adminPackagesQueryOptions = (page: number, pageSize = 10) =>
  queryOptions({
    queryKey: adminKeys.packages(page, pageSize),
    queryFn: () => listAdminPackages(page, pageSize),
    placeholderData: keepPreviousData,
  });

export const adminMetricsSummaryQueryOptions = (filters: AdminMetricsFilters) =>
  queryOptions({
    queryKey: adminKeys.metricsSummary(filters),
    queryFn: () =>
      getMetricsSummary({
        from: filters.from || undefined,
        to: filters.to || undefined,
        channel: "web",
      }),
    placeholderData: keepPreviousData,
  });

export const adminMetricsLogsQueryOptions = (filters: AdminMetricsFilters) =>
  queryOptions({
    queryKey: adminKeys.metricsLogs(filters),
    queryFn: () =>
      getChatMetricsList({
        from: filters.from ? toIsoStartOfDay(filters.from) : undefined,
        to: filters.to ? toIsoEndOfDay(filters.to) : undefined,
        channel: "web",
        limit: 500,
      }),
    placeholderData: keepPreviousData,
  });

export function useUpdateUserRoleMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, role }: { userId: string; role: "USER" | "ADMIN" }) =>
      updateAdminUserRole(userId, role),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: adminKeys.usersRoot }),
  });
}

export function useUpdateUserStatusMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, active }: { userId: string; active: boolean }) =>
      updateAdminUserStatus(userId, active),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: adminKeys.usersRoot }),
  });
}

export function useGrantUserCreditsMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, quantity }: { userId: string; quantity: number }) =>
      grantUserCredits(userId, quantity),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminKeys.usersRoot });
      void queryClient.invalidateQueries({ queryKey: adminKeys.creditsRoot });
    },
  });
}

/**
 * Mutación con actualización optimista (Clase 3 CapTech):
 * refleja de inmediato el nuevo estado (PAID/CANCELED) en caché,
 * revierte si la API falla y resincroniza en onSettled.
 */
export function useResolveCreditOrderMutation(page: number, pageSize = 10) {
  const queryClient = useQueryClient();
  const queryKey = adminKeys.credits(page, pageSize);

  return useMutation({
    mutationFn: ({
      creditId,
      action,
    }: {
      creditId: string;
      action: "approve" | "cancel";
    }) => (action === "approve" ? markCreditPaid(creditId) : cancelAdminCredit(creditId)),

    onMutate: async ({ creditId, action }) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<PagedCredits>(queryKey);
      const nextStatus: AdminCreditOrderRow["credit"]["payment"] =
        action === "approve" ? "PAID" : "CANCELED";

      queryClient.setQueryData<PagedCredits>(queryKey, (current) => {
        if (!current) return current;
        return {
          ...current,
          items: current.items.map((row) =>
            row.credit.creditId === creditId
              ? { ...row, credit: { ...row.credit, payment: nextStatus } }
              : row
          ),
        };
      });

      return { previous };
    },

    onError: (_error, _variables, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKey, context.previous);
      }
    },

    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: adminKeys.creditsRoot });
    },
  });
}

export function useResolveSubscriptionMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      subscriptionId,
      action,
    }: {
      subscriptionId: string;
      action: "approve" | "cancel";
    }) =>
      action === "approve"
        ? markSubscriptionPaid(subscriptionId)
        : cancelAdminSubscription(subscriptionId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminKeys.subscriptionsRoot });
      void queryClient.invalidateQueries({ queryKey: adminKeys.creditsRoot });
    },
  });
}

export function useSavePackageMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      packageId,
      payload,
    }: {
      packageId?: string;
      payload: AdminPackagePayload;
    }) => (packageId ? updateAdminPackage(packageId, payload) : createAdminPackage(payload)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: adminKeys.packagesRoot }),
  });
}

export function useTogglePackageMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ packageId, disable }: { packageId: string; disable: boolean }) =>
      toggleDisablePackage(packageId, disable),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: adminKeys.packagesRoot }),
  });
}

export function useDeletePackageMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (packageId: string) => deleteAdminPackage(packageId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: adminKeys.packagesRoot }),
  });
}
