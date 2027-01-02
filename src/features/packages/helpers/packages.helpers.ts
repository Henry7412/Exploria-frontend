import type { LandingPackage } from "@/features/packages/types/packages.types";
import { interpolate, type Messages } from "@/shared/i18n";

export function packageStyle(name: string | null): {
  bg: string;
  text: string;
  highlight?: boolean;
} {
  const key = String(name ?? "").toUpperCase();

  if (key.includes("BACKPACK")) return { bg: "bg-[#F6F6F6]", text: "text-[#151415]" };
  if (key.includes("EXPLOR")) return { bg: "bg-[#FFEFD8]", text: "text-[#151415]" };
  if (key.includes("ADVENT")) return { bg: "bg-[#FFE3B8]", text: "text-[#151415]" };
  if (key.includes("EXPED")) return { bg: "bg-[#FE6E3C]", text: "text-white", highlight: true };

  return { bg: "bg-[#F6F6F6]", text: "text-[#151415]" };
}

export function packageLabel(name: string | null): string {
  return String(name ?? "PACKAGE").toUpperCase();
}

export function packageFeatures(p: LandingPackage, messages: Messages): string[] {
  const key = String(p.name ?? "").toUpperCase();
  const creditsLine = interpolate(messages.packages.creditsLine, { count: p.credits ?? 0 });
  const desc = messages.packages.descriptions;

  if (key.includes("BACKPACK")) return [desc.BACKPACK, creditsLine];
  if (key.includes("EXPLOR")) return [desc.EXPLOR, creditsLine];
  if (key.includes("ADVENT")) return [desc.ADVENT, creditsLine];
  if (key.includes("EXPED")) return [desc.EXPED, creditsLine];

  return [creditsLine];
}
