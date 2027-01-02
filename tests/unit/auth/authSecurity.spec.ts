import { beforeEach, describe, expect, it } from "vitest";
import {
  clearSessionStorage,
  getAccessToken,
  getRefreshToken,
  getStoredUser,
  sanitizeNextPath,
  setSessionStorage,
} from "@/shared/lib/storage";

function makeUnsignedJwt(payload: Record<string, unknown>): string {
  const header = btoa(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const body = btoa(JSON.stringify(payload));
  return `${header}.${body}.signature`;
}

describe("auth security (zero localStorage tokens + safe redirects)", () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    clearSessionStorage();
  });

  it("nunca persiste accessToken, refreshToken ni user en localStorage ni sessionStorage", () => {
    const token = makeUnsignedJwt({
      sub: "user-1",
      role: "ADMIN",
      exp: Math.floor(Date.now() / 1000) + 1800,
    });

    setSessionStorage(token, {
      username: "henry",
      names: "Henry",
      lastNames: "Torres",
      role: "ADMIN",
    });

    // Vive solo en memoria RAM
    expect(getAccessToken()).toBe(token);
    expect(getStoredUser()?.username).toBe("henry");
    // El refreshToken nunca es accesible desde JS
    expect(getRefreshToken()).toBeNull();

    // Cero tokens o datos de usuario en Web Storage
    expect(localStorage.getItem("accessToken")).toBeNull();
    expect(localStorage.getItem("refreshToken")).toBeNull();
    expect(localStorage.getItem("user")).toBeNull();
    expect(sessionStorage.getItem("accessToken")).toBeNull();
    expect(sessionStorage.getItem("refreshToken")).toBeNull();
    expect(sessionStorage.getItem("user")).toBeNull();

    // Al cerrar sesión se limpia la RAM y el marcador de pestaña
    clearSessionStorage();
    expect(getAccessToken()).toBeNull();
    expect(getStoredUser()).toBeNull();
    expect(sessionStorage.getItem("exploria:tab-auth")).toBeNull();
  });

  it("bloquea Open Redirects y bucles de /auth en sanitizeNextPath", () => {
    expect(sanitizeNextPath("/admin/users?page=2")).toBe("/admin/users?page=2");
    expect(sanitizeNextPath("/destinos/puente-de-los-suspiros")).toBe(
      "/destinos/puente-de-los-suspiros"
    );
    expect(sanitizeNextPath("https://evil.com")).toBeNull();
    expect(sanitizeNextPath("//evil.com/phish")).toBeNull();
    expect(sanitizeNextPath("/\\evil.com")).toBeNull();
    expect(sanitizeNextPath("/auth/login")).toBeNull();
    expect(sanitizeNextPath("")).toBeNull();
  });
});
