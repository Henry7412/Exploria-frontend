import { describe, expect, it } from "vitest";
import {
  formatCurrencyAmount,
  formatPackageLabel,
  formatPlanLabel,
  formatRoleLabel,
  formatSubscriptionStatus,
} from "@/features/admin/helpers/admin.labels";

describe("admin.labels", () => {
  it("convierte enums técnicos de planes, suscripciones, roles y paquetes a etiquetas legibles", () => {
    expect(formatPlanLabel("PLAN_FREE")).toBe("Plan Gratuito");
    expect(formatPlanLabel("PLAN_WEEKLY")).toBe("Plan Semanal");
    expect(formatPlanLabel("PLAN_MONTHLY")).toBe("Plan Mensual");

    expect(formatSubscriptionStatus("IN_COMING")).toBe("Por iniciar");
    expect(formatSubscriptionStatus("ACTIVE")).toBe("Activa");
    expect(formatSubscriptionStatus("PAUSED")).toBe("Pausada");

    expect(formatPackageLabel("BACKPACKER")).toBe("Backpacker");
    expect(formatPackageLabel("Expedition")).toBe("Expedition");

    expect(formatRoleLabel("ADMIN")).toBe("Administrador");
    expect(formatRoleLabel("USER")).toBe("Usuario");
  });

  it("formatea montos en soles, dólares y gratis", () => {
    expect(formatCurrencyAmount(0, "PEN")).toBe("Gratis");
    expect(formatCurrencyAmount(25, "PEN")).toBe("S/ 25");
    expect(formatCurrencyAmount(10, "USD")).toBe("US$ 10");
  });
});
