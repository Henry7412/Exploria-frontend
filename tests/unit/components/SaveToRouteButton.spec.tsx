import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { SaveToRouteButton, useMyRouteStore } from "@/features/route-planner";
import { I18nProvider } from "@/shared/i18n";

const ITEM = {
  id: "destination:huaca-pucllana",
  slug: "huaca-pucllana",
  kind: "destination" as const,
  title: "Huaca Pucllana",
  subtitle: "Pirámide preinca en Miraflores",
  meta: "Miraflores",
  image: "/assets/Destinos/Huaca.jpg",
  prompt: "Historia de Huaca Pucllana",
};

describe("SaveToRouteButton", () => {
  beforeEach(() => {
    window.localStorage.setItem("exploria:locale", "es");
    useMyRouteStore.setState({ items: [], drawerOpen: false });
  });

  it("alterna el estado aria-pressed y actualiza el store Zustand al hacer clic", async () => {
    const user = userEvent.setup();

    render(
      <I18nProvider initialLocale="es">
        <SaveToRouteButton item={ITEM} variant="pill" />
      </I18nProvider>
    );

    const button = screen.getByRole("button", { name: /Guardar Huaca Pucllana/i });
    expect(button).toHaveAttribute("aria-pressed", "false");

    await user.click(button);

    expect(button).toHaveAttribute("aria-pressed", "true");
    expect(button).toHaveTextContent("En Mi Ruta");
    expect(useMyRouteStore.getState().items).toHaveLength(1);

    await user.click(button);
    expect(button).toHaveAttribute("aria-pressed", "false");
    expect(useMyRouteStore.getState().items).toHaveLength(0);
  });
});
