import { httpRequest } from "@/shared/api/httpClient";
import type {
  AdminCreditOrderRow,
  AdminPackagePayload,
  AdminPackageRow,
  AdminSubscriptionRow,
  AdminUserRow,
  ChatMetricLogRow,
  PaginationMeta,
} from "@/features/admin/types/admin.types";

type Paged<T> = {
  items: T[];
  pagination: PaginationMeta;
};

export async function listAdminUsers(params: {
  page?: number;
  pageSize?: number;
  search?: string;
  role?: "" | "USER" | "ADMIN";
  active?: "" | "true" | "false";
}): Promise<Paged<AdminUserRow>> {
  const { data } = await httpRequest<Paged<AdminUserRow>>("/api/v1/back-office/users", {
    method: "GET",
    auth: true,
    cache: "no-store",
    query: {
      page: params.page ?? 1,
      pageSize: params.pageSize ?? 10,
      search: params.search?.trim() || undefined,
      role: params.role || undefined,
      active: params.active || undefined,
    },
    errorMessage: "No se pudo cargar la lista de usuarios.",
  });

  return data ?? { items: [], pagination: { page: 1, pageSize: 10, total: 0 } };
}

export async function updateAdminUserRole(
  userId: string,
  role: "USER" | "ADMIN"
): Promise<void> {
  await httpRequest(`/api/v1/back-office/users/${userId}/role`, {
    method: "PUT",
    auth: true,
    body: { role },
    errorMessage: "No se pudo actualizar el rol del usuario.",
  });
}

export async function updateAdminUserStatus(userId: string, active: boolean): Promise<void> {
  await httpRequest(`/api/v1/back-office/users/${userId}/status`, {
    method: "PUT",
    auth: true,
    body: { active },
    errorMessage: "No se pudo actualizar el estado del usuario.",
  });
}

export async function grantUserCredits(
  userId: string,
  quantity: number
): Promise<{ creditId: string; quantity: number; availableCredits: number }> {
  const { data } = await httpRequest<{
    creditId: string;
    quantity: number;
    availableCredits: number;
  }>("/api/v1/back-office/credit/grant", {
    method: "POST",
    auth: true,
    body: { userId, quantity },
    errorMessage: "No se pudieron otorgar los créditos.",
  });

  return data ?? { creditId: "", quantity, availableCredits: quantity };
}

export async function listAdminCredits(
  page = 1,
  pageSize = 10
): Promise<Paged<AdminCreditOrderRow>> {
  const { data } = await httpRequest<Paged<AdminCreditOrderRow>>("/api/v1/back-office/credits", {
    method: "GET",
    auth: true,
    cache: "no-store",
    query: { page, pageSize },
    errorMessage: "No se pudieron cargar las órdenes de créditos.",
  });

  return data ?? { items: [], pagination: { page, pageSize, total: 0 } };
}

export async function markCreditPaid(creditId: string): Promise<void> {
  await httpRequest(`/api/v1/back-office/credit/${creditId}/paid`, {
    method: "PUT",
    auth: true,
    body: {},
    errorMessage: "No se pudo aprobar el pago de créditos.",
  });
}

export async function cancelAdminCredit(creditId: string): Promise<void> {
  await httpRequest(`/api/v1/back-office/credit/${creditId}/cancel`, {
    method: "PUT",
    auth: true,
    errorMessage: "No se pudo cancelar la orden de créditos.",
  });
}

export async function listAdminSubscriptions(
  page = 1,
  pageSize = 10
): Promise<Paged<AdminSubscriptionRow>> {
  const { data } = await httpRequest<Paged<AdminSubscriptionRow>>(
    "/api/v1/back-office/users/plan",
    {
      method: "GET",
      auth: true,
      cache: "no-store",
      query: { page, pageSize },
      errorMessage: "No se pudieron cargar las solicitudes de planes.",
    }
  );

  return data ?? { items: [], pagination: { page, pageSize, total: 0 } };
}

export async function markSubscriptionPaid(subscriptionId: string): Promise<void> {
  await httpRequest(`/api/v1/back-office/user/plan/${subscriptionId}/paid`, {
    method: "PUT",
    auth: true,
    body: {},
    errorMessage: "No se pudo aprobar el pago del plan.",
  });
}

export async function cancelAdminSubscription(subscriptionId: string): Promise<void> {
  await httpRequest(`/api/v1/back-office/user/plan/${subscriptionId}/cancel`, {
    method: "PUT",
    auth: true,
    errorMessage: "No se pudo cancelar el plan.",
  });
}

export async function listAdminPackages(
  page = 1,
  pageSize = 10
): Promise<Paged<AdminPackageRow>> {
  const { data } = await httpRequest<Paged<AdminPackageRow>>(
    "/api/v1/back-office/packages-list",
    {
      method: "GET",
      auth: true,
      cache: "no-store",
      query: { page, pageSize },
      errorMessage: "No se pudieron cargar los paquetes.",
    }
  );

  return data ?? { items: [], pagination: { page, pageSize, total: 0 } };
}

export async function createAdminPackage(payload: AdminPackagePayload): Promise<void> {
  await httpRequest("/api/v1/back-office/packages", {
    method: "POST",
    auth: true,
    body: payload,
    errorMessage: "No se pudo crear el paquete.",
  });
}

export async function updateAdminPackage(
  packageId: string,
  payload: AdminPackagePayload
): Promise<void> {
  await httpRequest(`/api/v1/back-office/packages/${packageId}`, {
    method: "PUT",
    auth: true,
    body: payload,
    errorMessage: "No se pudo actualizar el paquete.",
  });
}

export async function toggleDisablePackage(packageId: string, disable: boolean): Promise<void> {
  await httpRequest(`/api/v1/back-office/packages/${packageId}/disable`, {
    method: "PUT",
    auth: true,
    body: { disable },
    errorMessage: "No se pudo cambiar el estado del paquete.",
  });
}

export async function deleteAdminPackage(packageId: string): Promise<void> {
  await httpRequest(`/api/v1/back-office/packages/${packageId}`, {
    method: "DELETE",
    auth: true,
    errorMessage: "No se pudo eliminar el paquete.",
  });
}

export async function upsertRagDocument(id: string, text: string): Promise<void> {
  await httpRequest("/api/v1/landing/rag/upsert", {
    method: "POST",
    auth: true,
    body: { id, text },
    errorMessage: "No se pudo guardar el documento en la base de conocimiento.",
  });
}

export async function getChatMetricsList(params?: {
  from?: string;
  to?: string;
  channel?: string;
  limit?: number;
}): Promise<ChatMetricLogRow[]> {
  const { data } = await httpRequest<ChatMetricLogRow[]>("/api/v1/landing/chat/metrics/list", {
    method: "GET",
    auth: true,
    cache: "no-store",
    query: {
      from: params?.from,
      to: params?.to,
      channel: params?.channel,
      limit: params?.limit ?? 20,
    },
    errorMessage: "No se pudo obtener el listado de interacciones.",
  });

  return Array.isArray(data) ? data : [];
}
