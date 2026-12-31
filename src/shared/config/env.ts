const rawApiUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "";
const rawSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ?? "http://localhost:3000";

export const env = {
  apiUrl: rawApiUrl,
  siteUrl: rawSiteUrl,
  whatsappPhone: process.env.NEXT_PUBLIC_WHATSAPP_PHONE ?? "",
  whatsappText: process.env.NEXT_PUBLIC_WHATSAPP_TEXT ?? "",
} as const;

export function requireApiUrl(): string {
  if (!env.apiUrl) {
    throw new Error("NEXT_PUBLIC_API_URL no está definido en las variables de entorno.");
  }
  return env.apiUrl;
}
