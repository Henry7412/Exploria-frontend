const rawApiUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "";

export const env = {
  apiUrl: rawApiUrl,
  whatsappPhone: process.env.NEXT_PUBLIC_WHATSAPP_PHONE ?? "",
  whatsappText: process.env.NEXT_PUBLIC_WHATSAPP_TEXT ?? "",
} as const;

export function requireApiUrl(): string {
  if (!env.apiUrl) {
    throw new Error("NEXT_PUBLIC_API_URL no está definido en las variables de entorno.");
  }
  return env.apiUrl;
}
