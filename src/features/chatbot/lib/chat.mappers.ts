import { SYSTEM_MESSAGE_LABELS } from "@/features/chatbot/constants/chat.actions";
import type { ChatRole, Recommendation, UiChatMessage } from "@/features/chatbot/types/chat.types";
import { interpolate, type Messages } from "@/shared/i18n";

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

export function toUiMsg(raw: unknown, messages?: Messages): UiChatMessage {
  if (!raw || typeof raw !== "object") {
    return { id: safeUuid(), role: "model", text: "" };
  }

  const m = raw as Record<string, unknown>;

  const maybeData = m.data;
  if (maybeData && typeof maybeData === "object" && !Array.isArray(maybeData)) {
    return toUiMsg(maybeData, messages);
  }

  const maybeItems = m.items;
  if (
    Array.isArray(maybeItems) &&
    maybeItems.length > 0 &&
    typeof maybeItems[0] === "object" &&
    maybeItems[0] !== null
  ) {
    return toUiMsg(maybeItems[0], messages);
  }

  let text = "";
  const imageUrls: string[] = [];

  const pushImgUrl = (img: unknown) => {
    if (!img || typeof img !== "object") return;
    const obj = img as Record<string, unknown>;
    const url =
      typeof obj.fullUrl === "string"
        ? obj.fullUrl
        : typeof obj.url === "string"
          ? obj.url
          : undefined;
    if (url && !imageUrls.includes(url)) {
      imageUrls.push(url);
    }
  };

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

    if (Array.isArray(vObj.images)) {
      vObj.images.forEach(pushImgUrl);
    }
    pushImgUrl(vObj.image);

    if (!actions.length && Array.isArray(vObj.actions)) {
      actions = vObj.actions.filter((x): x is string => typeof x === "string");
    }

    if (!recommendations && Array.isArray(vObj.recommendations)) {
      recommendations = vObj.recommendations as Recommendation[];
    }
  } else if (typeof m.text === "string") {
    text = m.text;
  }

  if (Array.isArray(m.images)) {
    m.images.forEach(pushImgUrl);
  }
  pushImgUrl(m.image);

  const createdAt =
    typeof m.createdAt === "string"
      ? m.createdAt
      : m.createdAt instanceof Date
        ? m.createdAt.toISOString()
        : undefined;

  const trimmed = text.trim();
  const localizedSystemMap = messages?.chatbot.system as Record<string, string> | undefined;
  const normalizedText =
    localizedSystemMap?.[trimmed] ?? SYSTEM_MESSAGE_LABELS[trimmed] ?? text;

  const role = (m.role as ChatRole) ?? "model";
  const imageUrl = imageUrls[0];
  const fallbackImageText =
    imageUrls.length > 1
      ? messages
        ? interpolate(messages.chatbot.imagesSent, { count: imageUrls.length })
        : `${imageUrls.length} imágenes enviadas`
      : messages?.chatbot.imageSent ?? "Imagen enviada";

  const displayText =
    normalizedText.trim() || (role === "user" && imageUrl ? fallbackImageText : normalizedText);

  return {
    id: typeof m._id === "string" ? m._id : safeUuid(),
    role,
    text: displayText,
    createdAt,
    actions,
    imageUrl,
    imageUrls: imageUrls.length ? imageUrls : undefined,
    recommendations,
  };
}
