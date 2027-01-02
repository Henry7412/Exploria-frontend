export type TravelerTipInput = {
  author: string;
  rating: string | number;
  tip: string;
};

export type TravelerTipFieldErrors = Partial<Record<"author" | "rating" | "tip", string>>;

export type TravelerTipRecord = {
  id: string;
  slug: string;
  author: string;
  rating: number;
  tip: string;
  createdAt: string;
};

export const TRAVELER_TIP_CREATED_EVENT = "exploria:traveler-tip-created";

export type TravelerTipActionState = {
  ok: boolean;
  message: string;
  submittedAt?: number;
  createdTip?: TravelerTipRecord;
  errors: TravelerTipFieldErrors;
  values: {
    author: string;
    rating: string;
    tip: string;
  };
};

export const INITIAL_TIP_ACTION_STATE: TravelerTipActionState = {
  ok: false,
  message: "",
  errors: {},
  values: {
    author: "",
    rating: "5",
    tip: "",
  },
};

export type ValidatedTravelerTip = {
  author: string;
  rating: number;
  tip: string;
};

export type TravelerTipValidationResult =
  | { valid: true; data: ValidatedTravelerTip }
  | { valid: false; errors: TravelerTipFieldErrors };

export function validateTravelerTipInput(
  input: TravelerTipInput
): TravelerTipValidationResult {
  const errors: TravelerTipFieldErrors = {};
  const author = input.author.trim();
  const tip = input.tip.trim();
  const numericRating = Number(input.rating);

  if (author.length < 2) {
    errors.author = "Ingresa tu nombre o apodo (mínimo 2 caracteres).";
  } else if (author.length > 60) {
    errors.author = "El nombre no puede superar los 60 caracteres.";
  }

  if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
    errors.rating = "Selecciona una calificación entre 1 y 5 estrellas.";
  }

  if (tip.length < 10) {
    errors.tip = "Comparte un consejo útil de al menos 10 caracteres.";
  } else if (tip.length > 280) {
    errors.tip = "El consejo no puede superar los 280 caracteres.";
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    data: {
      author,
      rating: numericRating,
      tip,
    },
  };
}
