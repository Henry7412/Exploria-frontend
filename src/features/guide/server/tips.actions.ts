"use server";

import { revalidateTag } from "next/cache";
import { getDestinationBySlug } from "@/features/guide/data/guide.catalog";
import {
  validateTravelerTipInput,
  type TravelerTipActionState,
} from "@/features/guide/lib/tips.validation";
import { destinationTipsTag } from "./tips.queries";
import { appendDestinationTipToStore } from "./tips.store";

export async function submitTravelerTipAction(
  _prevState: TravelerTipActionState,
  formData: FormData
): Promise<TravelerTipActionState> {
  const slug = String(formData.get("slug") ?? "").trim();
  const author = String(formData.get("author") ?? "");
  const rating = String(formData.get("rating") ?? "5");
  const tip = String(formData.get("tip") ?? "");

  const destination = getDestinationBySlug(slug);
  if (!destination) {
    return {
      ok: false,
      message: "El destino seleccionado no existe.",
      errors: {},
      values: { author, rating, tip },
    };
  }

  const validation = validateTravelerTipInput({ author, rating, tip });
  if (!validation.valid) {
    return {
      ok: false,
      message: "Revisa los campos marcados antes de publicar tu recomendación.",
      errors: validation.errors,
      values: { author, rating, tip },
    };
  }

  await appendDestinationTipToStore(destination.slug, validation.data);

  // Invalida la caché del destino inmediatamente (Next.js 16 CacheLifeConfig expire: 0)
  revalidateTag(destinationTipsTag(destination.slug), { expire: 0 });

  return {
    ok: true,
    message: "Gracias por compartir tu consejo. Ya está visible en esta guía.",
    errors: {},
    values: {
      author: "",
      rating: "5",
      tip: "",
    },
  };
}
