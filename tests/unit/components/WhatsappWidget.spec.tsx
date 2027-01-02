import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import WhatsappWidget from "@/features/landing/components/WhatsappWidget";
import { I18nProvider } from "@/shared/i18n";

describe("WhatsappWidget (aviso informativo Fase 2)", () => {
  beforeEach(() => {
    window.localStorage.setItem("exploria:locale", "es");
  });

  it("abre el modal de Próximamente · Fase 2 al hacer clic y permite abrir el asistente web", async () => {
    const user = userEvent.setup();
    const onOpenChat = vi.fn();

    render(
      <I18nProvider initialLocale="es">
        <WhatsappWidget onOpenChat={onOpenChat} />
      </I18nProvider>
    );

    const trigger = screen.getByRole("button", { name: /ExplorIA en WhatsApp/i });
    await user.click(trigger);

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText(/Próximamente · Fase 2/i)).toBeInTheDocument();
    expect(screen.getByText(/ExplorIA en WhatsApp está en camino/i)).toBeInTheDocument();

    const openWebBtn = screen.getByRole("button", { name: /Usar asistente web/i });
    await user.click(openWebBtn);

    expect(onOpenChat).toHaveBeenCalledTimes(1);
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });

  it("se cierra al pulsar Entendido o la tecla Escape", async () => {
    const user = userEvent.setup();

    render(
      <I18nProvider initialLocale="es">
        <WhatsappWidget />
      </I18nProvider>
    );

    const trigger = screen.getByRole("button", { name: /ExplorIA en WhatsApp/i });
    await user.click(trigger);
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Entendido/i }));
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    await user.click(trigger);
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });
});
