import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn() }),
}));

vi.mock("@/features/guide/server/tips.actions", () => ({
  submitTravelerTipAction: vi.fn(async () => ({
    ok: true,
    message: "Publicado",
    errors: {},
    values: { author: "", rating: "5", tip: "" },
  })),
}));

import TravelerTipForm from "@/features/guide/components/TravelerTipForm";

describe("TravelerTipForm", () => {
  it("renderiza los campos accesibles y el botón de envío", () => {
    render(<TravelerTipForm slug="puente-de-los-suspiros" />);

    expect(screen.getByLabelText(/Tu nombre o apodo/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Calificación/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Tu recomendación práctica/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Publicar consejo/i })).toBeEnabled();
  });
});
