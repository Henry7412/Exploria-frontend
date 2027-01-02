import { describe, expect, it } from "vitest";
import {
  extractBackendMessage,
  unwrapApiResponse,
} from "@/shared/api/httpClient";

describe("httpClient helpers", () => {
  it("extrae mensajes del backend en formatos plano, anidado y arreglo", () => {
    expect(extractBackendMessage({ message: "Credenciales inválidas" })).toBe(
      "Credenciales inválidas"
    );
    expect(extractBackendMessage({ data: { message: "Saldo insuficiente" } })).toBe(
      "Saldo insuficiente"
    );
    expect(extractBackendMessage({ message: ["Primer error", "Segundo error"] })).toBe(
      "Primer error"
    );
    expect(extractBackendMessage(null)).toBeNull();
  });

  it("desenvuelve respuestas en formatos { data: { data } }, { data } y plano", () => {
    expect(
      unwrapApiResponse<{ id: number }>({
        message: "OK",
        data: { message: "Interno", data: { id: 1 } },
      })
    ).toEqual({ message: "Interno", data: { id: 1 } });

    expect(
      unwrapApiResponse<{ id: number }>({ message: "Creado", data: { id: 2 } })
    ).toEqual({ message: "Creado", data: { id: 2 } });

    expect(unwrapApiResponse<{ id: number }>({ id: 3 })).toEqual({
      message: undefined,
      data: { id: 3 },
    });
  });
});
