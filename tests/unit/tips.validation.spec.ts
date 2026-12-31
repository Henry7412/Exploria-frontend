import { describe, expect, it } from "vitest";
import { validateTravelerTipInput } from "@/features/guide/lib/tips.validation";

describe("validateTravelerTipInput", () => {
  it("acepta un consejo válido y recorta espacios sobrantes", () => {
    const result = validateTravelerTipInput({
      author: "  Camila R.  ",
      rating: "5",
      tip: "  Llega antes del atardecer para aprovechar la mejor luz del malecón.  ",
    });

    expect(result.valid).toBe(true);
    if (result.valid) {
      expect(result.data).toEqual({
        author: "Camila R.",
        rating: 5,
        tip: "Llega antes del atardecer para aprovechar la mejor luz del malecón.",
      });
    }
  });

  it("reporta errores claros cuando los campos están vacíos o fuera de rango", () => {
    const result = validateTravelerTipInput({
      author: "A",
      rating: "9",
      tip: "Corto",
    });

    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.errors.author).toBeTruthy();
      expect(result.errors.rating).toBeTruthy();
      expect(result.errors.tip).toBeTruthy();
    }
  });

  it("rechaza consejos que superan los 280 caracteres", () => {
    const result = validateTravelerTipInput({
      author: "Lucas M.",
      rating: 4,
      tip: "a".repeat(281),
    });

    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.errors.tip).toContain("280");
    }
  });
});
