import { SYSTEM_MESSAGE_LABELS } from "@/features/chatbot/constants/chat.actions";
import type { ChatRole, Recommendation, UiChatMessage } from "@/features/chatbot/types/chat.types";

export function safeExternalUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:" ? parsed.toString() : null;
  } catch {
    return null;
  }
}

export function safeUuid(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function splitParagraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/g)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function toggleInArray<T extends string>(arr: T[], value: T): T[] {
  return arr.includes(value) ? arr.filter((x) => x !== value) : [...arr, value];
}

export function toUiMsg(raw: unknown): UiChatMessage {
  if (!raw || typeof raw !== "object") {
    return { id: safeUuid(), role: "model", text: "" };
  }

  const m = raw as Record<string, unknown>;

  const maybeData = m.data;
  if (maybeData && typeof maybeData === "object" && !Array.isArray(maybeData)) {
    return toUiMsg(maybeData);
  }

  const maybeItems = m.items;
  if (
    Array.isArray(maybeItems) &&
    maybeItems.length > 0 &&
    typeof maybeItems[0] === "object" &&
    maybeItems[0] !== null
  ) {
    return toUiMsg(maybeItems[0]);
  }

  let text = "";
  let imageUrl: string | undefined;

  let actions: string[] = Array.isArray(m.actions)
    ? m.actions.filter((x): x is string => typeof x === "string")
    : [];

  let recommendations: Recommendation[] | undefined = Array.isArray(m.recommendations)
    ? (m.recommendations as Recommendation[])
    : undefined;

  const v = m.value;

  if (typeof v === "string") {
    text = v;
  } else if (v && typeof v === "object") {
    const vObj = v as Record<string, unknown>;

    text =
      typeof vObj.value === "string" ? vObj.value : typeof vObj.text === "string" ? vObj.text : "";

    const img = vObj.image as Record<string, unknown> | undefined;
    imageUrl =
      typeof img?.fullUrl === "string"
        ? img.fullUrl
        : typeof img?.url === "string"
          ? img.url
          : undefined;

    if (!actions.length && Array.isArray(vObj.actions)) {
      actions = vObj.actions.filter((x): x is string => typeof x === "string");
    }

    if (!recommendations && Array.isArray(vObj.recommendations)) {
      recommendations = vObj.recommendations as Recommendation[];
    }
  } else if (typeof m.text === "string") {
    text = m.text;
  }

  if (!imageUrl && m.image && typeof m.image === "object") {
    const rootImg = m.image as Record<string, unknown>;
    imageUrl =
      typeof rootImg.fullUrl === "string"
        ? rootImg.fullUrl
        : typeof rootImg.url === "string"
          ? rootImg.url
          : undefined;
  }

  const createdAt =
    typeof m.createdAt === "string"
      ? m.createdAt
      : m.createdAt instanceof Date
        ? m.createdAt.toISOString()
        : undefined;

  const normalizedText = SYSTEM_MESSAGE_LABELS[text.trim()] ?? text;
  const role = (m.role as ChatRole) ?? "model";
  const displayText =
    normalizedText.trim() || (role === "user" && imageUrl ? "📷 Imagen enviada" : normalizedText);

  return {
    id: typeof m._id === "string" ? m._id : safeUuid(),
    role,
    text: displayText,
    createdAt,
    actions,
    imageUrl,
    recommendations,
  };
}
