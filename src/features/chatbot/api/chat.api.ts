import { httpRequest } from "@/shared/api/httpClient";
import type {
  ChatHistoryItem,
  ChatHistoryResponse,
  ChatMemorySyncDto,
  ChatMemorySyncResponse,
  ChatMessage,
  RecommendationResponse,
} from "@/features/chatbot/types/chat.types";

export type ChatSessionSummary = {
  _id: string;
  user?: boolean;
  jobTitle?: string;
  favoriteFoods?: string;
  medicalConsiderations?: string;
  funFact?: string;
  perspectives?: string[];
  voiceTones?: string[];
};

export async function getOrCreateChat(
  deviceId: string,
  options?: { forceNew?: boolean }
): Promise<ChatSessionSummary> {
  const { data } = await httpRequest<{ chat: ChatSessionSummary }>("/api/v1/landing/chat", {
    method: "POST",
    auth: true,
    body: {
      deviceId,
      ...(options?.forceNew ? { forceNew: true } : {}),
    },
    errorMessage: "No se pudo iniciar el chat.",
  });

  if (!data?.chat?._id) {
    throw new Error("No se pudo iniciar el chat.");
  }

  return data.chat;
}

export async function listUserChats(): Promise<ChatHistoryItem[]> {
  const { data } = await httpRequest<{ items: ChatHistoryItem[] }>("/api/v1/landing/chats", {
    method: "GET",
    auth: true,
    errorMessage: "No se pudo cargar el historial de conversaciones.",
  });

  return data?.items ?? [];
}

export async function deleteUserChat(chatId: string): Promise<void> {
  await httpRequest<{ deleted: boolean; chatId: string }>(`/api/v1/landing/chat/${chatId}`, {
    method: "DELETE",
    auth: true,
    errorMessage: "No se pudo eliminar la conversación.",
  });
}

export async function getChatMessages(
  chatId: string,
  page = 1,
  pageSize = 50,
  deviceId?: string
): Promise<ChatHistoryResponse> {
  const { data } = await httpRequest<ChatHistoryResponse>(
    `/api/v1/landing/chat/${chatId}/messages`,
    {
      method: "GET",
      auth: true,
      query: { page, pageSize, ...(deviceId ? { deviceId } : {}) },
      errorMessage: "No se pudo cargar el historial.",
    }
  );

  return data ?? { items: [], pagination: { page, pageSize, total: 0 } };
}

export async function sendChatMessage(
  chatId: string,
  deviceId: string,
  value: string
): Promise<ChatMessage | undefined> {
  const form = new FormData();
  form.append("deviceId", deviceId);
  form.append("value", value);

  const { data } = await httpRequest<ChatMessage>(`/api/v1/landing/chat/${chatId}/message`, {
    method: "POST",
    auth: true,
    body: form,
    errorMessage: "No se pudo enviar el mensaje.",
  });

  return data;
}

export async function sendChatMessageMultipart(
  chatId: string,
  deviceId: string,
  value?: string,
  files?: File | File[]
): Promise<ChatMessage | undefined> {
  const form = new FormData();
  form.append("deviceId", deviceId);
  if (value && value.trim()) form.append("value", value.trim());
  const list = Array.isArray(files) ? files : files ? [files] : [];
  for (const f of list) {
    form.append("file", f);
  }

  const { data } = await httpRequest<ChatMessage>(`/api/v1/landing/chat/${chatId}/message`, {
    method: "POST",
    auth: true,
    body: form,
    errorMessage: "No se pudo enviar el mensaje con imagen.",
  });

  return data;
}

export async function newChat(deviceId: string): Promise<string> {
  const { data } = await httpRequest<{ chat: { _id: string } }>("/api/v1/landing/chat/new", {
    method: "POST",
    auth: true,
    body: { deviceId },
    errorMessage: "No se pudo crear un nuevo chat.",
  });

  if (!data?.chat?._id) {
    throw new Error("No se pudo crear un nuevo chat.");
  }

  return data.chat._id;
}

export type AudioTranscriptionResponse = {
  transcript: string;
  creditsCharged?: number;
  remainingCredits?: number;
};

export async function sendAudioMessage(file: File): Promise<AudioTranscriptionResponse> {
  const form = new FormData();
  form.append("file", file);

  const { data } = await httpRequest<AudioTranscriptionResponse>("/api/v1/landing/message/audio", {
    method: "POST",
    auth: true,
    body: form,
    errorMessage: "No se pudo transcribir el audio.",
  });

  return data ?? { transcript: "" };
}

export async function requestRecommendation(
  chatId: string,
  deviceId: string,
  action: string
): Promise<RecommendationResponse | undefined> {
  const { data } = await httpRequest<{ items: RecommendationResponse[] }>(
    "/api/v1/landing/chat/recommendation",
    {
      method: "POST",
      auth: true,
      body: { chatId, deviceId, action },
      errorMessage: "No se pudo generar la recomendación.",
    }
  );

  return data?.items?.[0];
}

export async function chatMemorySync(
  payload: ChatMemorySyncDto
): Promise<ChatMemorySyncResponse | undefined> {
  const { data } = await httpRequest<ChatMemorySyncResponse>("/api/v1/landing/chat/memory-sync", {
    method: "PUT",
    auth: true,
    body: payload,
    errorMessage: "No se pudo guardar preferencias.",
  });

  return data;
}
