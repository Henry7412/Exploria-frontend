import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SaveToRouteButton, useMyRouteStore } from "@/features/route-planner";
import { I18nProvider } from "@/shared/i18n";
import { ToastProvider } from "@/shared/ui/ToastProvider";

let mockIsAuthenticated = false;
const saveMyRouteMock = vi.fn().mockResolvedValue([]);

vi.mock("@/features/auth", () => ({
  useAuth: () => ({
    isAuthenticated: mockIsAuthenticated,
    user: mockIsAuthenticated ? { username: "ana", names: "Ana" } : null,
    token: mockIsAuthenticated ? "fake-token" : null,
    isAdmin: false,
    isLoadingSession: false,
    isLoggingOut: false,
    login: vi.fn(),
    logout: vi.fn(),
  }),
}));

vi.mock("@/features/route-planner/api/myRoute.api", () => ({
  fetchMyRoute: vi.fn().mockResolvedValue([]),
  saveMyRoute: (...args: unknown[]) => saveMyRouteMock(...args),
}));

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
    saveMyRouteMock.mockClear();
    mockIsAuthenticated = false;
    useMyRouteStore.getState().resetForLogout();
  });

  it("como invitado no guarda y muestra aviso + abre el drawer para invitar a crear cuenta", async () => {
    const user = userEvent.setup();

    render(
      <I18nProvider initialLocale="es">
        <ToastProvider>
          <SaveToRouteButton item={ITEM} variant="pill" />
        </ToastProvider>
      </I18nProvider>
    );

    const button = screen.getByRole("button", { name: /Guardar Huaca Pucllana/i });
    expect(button).toHaveAttribute("aria-pressed", "false");

    await user.click(button);

    expect(button).toHaveAttribute("aria-pressed", "false");
    expect(useMyRouteStore.getState().items).toHaveLength(0);
    expect(useMyRouteStore.getState().drawerOpen).toBe(true);
    expect(saveMyRouteMock).not.toHaveBeenCalled();
    expect(screen.getByText(/Inicia sesión para guardar en Mi Ruta/i)).toBeInTheDocument();
  });

  it("como usuario autenticado alterna el estado aria-pressed y sincroniza su ruta", async () => {
    const user = userEvent.setup();
    mockIsAuthenticated = true;
    useMyRouteStore.getState().hydrateForUser("user:ana", []);

    render(
      <I18nProvider initialLocale="es">
        <ToastProvider>
          <SaveToRouteButton item={ITEM} variant="pill" />
        </ToastProvider>
      </I18nProvider>
    );

    const button = screen.getByRole("button", { name: /Guardar Huaca Pucllana/i });
    expect(button).toHaveAttribute("aria-pressed", "false");

    await user.click(button);

    expect(button).toHaveAttribute("aria-pressed", "true");
    expect(button).toHaveTextContent("En Mi Ruta");
    expect(useMyRouteStore.getState().items).toHaveLength(1);
    expect(saveMyRouteMock).toHaveBeenCalledTimes(1);

    await user.click(button);
    expect(button).toHaveAttribute("aria-pressed", "false");
    expect(useMyRouteStore.getState().items).toHaveLength(0);
  });
});
