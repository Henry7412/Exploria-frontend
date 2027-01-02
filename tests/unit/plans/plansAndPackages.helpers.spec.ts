import { describe, expect, it } from "vitest";
import {
  packageFeatures,
  packageLabel,
} from "@/features/packages/helpers/packages.helpers";
import { planFeatures, planLabel } from "@/features/plans/helpers/plans.helpers";
import { MESSAGES } from "@/shared/i18n";

describe("plans y packages helpers (multilingüe)", () => {
  it("traduce etiquetas y beneficios de planes en los 4 idiomas", () => {
    expect(planLabel("PLAN_FREE", MESSAGES.es)).toBe("Plan Gratuito");
    expect(planLabel("PLAN_WEEKLY", MESSAGES.en)).toBe("Weekly Plan");
    expect(planLabel("PLAN_MONTHLY", MESSAGES.fr)).toBe("Formule Mensuelle");

    const monthlyFeaturesEn = planFeatures(
      {
        _id: "p3",
        name: "PLAN_MONTHLY",
        period: "MONTHLY",
        duration: 1,
        amount: 25,
        discount: 0,
        credits: 200,
        annual: false,
        coin: "PEN",
        client: "USER",
      },
      MESSAGES.en
    );
    expect(monthlyFeaturesEn).toEqual([
      "Duration: 1 month(s)",
      "Includes 200 credits",
      "Text + Voice + Image analysis",
    ]);
  });

  it("formatea etiquetas y descripciones de paquetes según el idioma", () => {
    expect(packageLabel("backpacker")).toBe("BACKPACKER");

    const featuresPt = packageFeatures(
      {
        _id: "pk1",
        name: "EXPLORER",
        amount: 15,
        credits: 120,
        coin: "PEN",
      },
      MESSAGES.pt
    );
    expect(featuresPt).toEqual([
      MESSAGES.pt.packages.descriptions.EXPLOR,
      "120 créditos",
    ]);
  });
});
