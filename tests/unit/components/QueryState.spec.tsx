import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import QueryState from "@/shared/ui/QueryState";

describe("QueryState", () => {
  it("muestra indicador de carga cuando isPending es true", () => {
    render(
      <QueryState
        query={{
          isPending: true,
          isError: false,
          error: null,
          data: undefined,
          refetch: vi.fn(),
        }}
      >
        {() => <p>Contenido</p>}
      </QueryState>
    );

    expect(screen.getByRole("status", { name: /Cargando datos/i })).toBeInTheDocument();
  });

  it("muestra el error y permite reintentar llamando a refetch", async () => {
    const user = userEvent.setup();
    const refetch = vi.fn();

    render(
      <QueryState
        query={{
          isPending: false,
          isError: true,
          error: new Error("Servidor temporalmente no disponible"),
          data: undefined,
          refetch,
        }}
      >
        {() => <p>Contenido</p>}
      </QueryState>
    );

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Servidor temporalmente no disponible"
    );
    await user.click(screen.getByRole("button", { name: /Reintentar/i }));
    expect(refetch).toHaveBeenCalledTimes(1);
  });

  it("muestra estado vacío cuando isEmpty devuelve true y datos cuando hay registros", () => {
    const { rerender } = render(
      <QueryState
        query={{
          isPending: false,
          isError: false,
          error: null,
          data: [] as string[],
          refetch: vi.fn(),
        }}
        isEmpty={(list) => list.length === 0}
        emptyTitle="Sin registros"
      >
        {(list) => <p>Total: {list.length}</p>}
      </QueryState>
    );

    expect(screen.getByText("Sin registros")).toBeInTheDocument();

    rerender(
      <QueryState
        query={{
          isPending: false,
          isError: false,
          error: null,
          data: ["Miraflores", "Barranco"],
          refetch: vi.fn(),
        }}
        isEmpty={(list) => list.length === 0}
      >
        {(list) => <p>Total: {list.length}</p>}
      </QueryState>
    );

    expect(screen.getByText("Total: 2")).toBeInTheDocument();
  });
});
