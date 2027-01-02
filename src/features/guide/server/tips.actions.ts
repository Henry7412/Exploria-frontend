"use server";

import { getDestinationBySlug } from "@/features/guide/data/guide.catalog";
import {
  validateTravelerTipInput,
  type TravelerTipActionState,
} from "@/features/guide/lib/tips.validation";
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

  const createdTip = await appendDestinationTipToStore(destination.slug, validation.data);

  return {
    ok: true,
    message: "Gracias por compartir tu consejo. Ya está visible en esta guía.",
    submittedAt: Date.now(),
    createdTip,
    errors: {},
    values: {
      author: "",
      rating: "5",
      tip: "",
    },
  };
}
