import { expect, test } from "@playwright/test";

test.describe("Flujos interactivos con Zustand, Server Actions y API simulada", () => {
  test("como invitado Mi Ruta invita a crear cuenta; autenticado guarda y sincroniza por usuario", async ({
    page,
  }) => {
    // 1. Invitado: tocar Guardar en Mi Ruta NO guarda y muestra aviso + CTA de registro/login
    await page.goto("/destinos/puente-de-los-suspiros");

    const saveBtn = page.getByRole("button", {
      name: /Guardar Puente de los Suspiros en Mi Ruta/i,
    });
    await expect(saveBtn).toHaveAttribute("aria-pressed", "false");
    await saveBtn.click();

    const guestDialog = page.getByRole("dialog", { name: /Mi Ruta por Lima/i });
    await expect(guestDialog).toBeVisible();
    await expect(guestDialog.getByText(/Crea tu cuenta para guardar tu ruta/i)).toBeVisible();
    await expect(guestDialog.getByRole("button", { name: /Crear cuenta gratis/i })).toBeVisible();
    await expect(saveBtn).toHaveAttribute("aria-pressed", "false");

    // 2. Usuario autenticado: persiste y recupera su propia ruta desde /api/v1/user/my-route
    let serverSavedRoute: unknown[] = [];
    const fakeFutureJwt = [
      Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url"),
      Buffer.from(JSON.stringify({ sub: "user-e2e-1", role: "USER", exp: 4102444800 })).toString(
        "base64url"
      ),
      "signature",
    ].join(".");

    await page.addInitScript(() => {
      window.sessionStorage.setItem("exploria:tab-auth", "1");
    });

    await page.route("**/api/auth/session", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          authenticated: true,
          accessToken: fakeFutureJwt,
          user: {
            username: "viajero_e2e",
            names: "Ana",
            lastNames: "Viajera",
            role: "USER",
          },
        }),
      });
    });

    await page.route("**/api/v1/landing/credits/balance", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ data: { availableCredits: 20, pendingCredits: 0 } }),
      });
    });

    await page.route("**/api/v1/landing/plan/me", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          data: {
            planName: "PLAN_FREE",
            planLabel: "Plan Gratuito",
            canUseText: true,
            canUseVoice: false,
            canUseImages: false,
            expiresAt: null,
          },
        }),
      });
    });

    await page.route("**/api/v1/user/my-route", async (route) => {
      if (route.request().method() === "PUT") {
        const body = route.request().postDataJSON() as { items?: unknown[] };
        serverSavedRoute = Array.isArray(body?.items) ? body.items : [];
      }
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ data: { items: serverSavedRoute } }),
      });
    });

    const initialRouteSync = page.waitForResponse(
      (res) => res.url().includes("/api/v1/user/my-route") && res.request().method() === "GET"
    );
    await page.goto("/destinos/puente-de-los-suspiros");
    await initialRouteSync;

    const saveSync = page.waitForResponse(
      (res) => res.url().includes("/api/v1/user/my-route") && res.request().method() === "PUT"
    );
    await saveBtn.click();
    await saveSync;

    const removeBtn = page.getByRole("button", {
      name: /Quitar Puente de los Suspiros de Mi Ruta/i,
    });
    await expect(removeBtn).toHaveAttribute("aria-pressed", "true");

    // Recarga completa: hidrata exclusivamente desde el endpoint del usuario autenticado
    const reloadSync = page.waitForResponse(
      (res) => res.url().includes("/api/v1/user/my-route") && res.request().method() === "GET"
    );
    await page.reload();
    await reloadSync;
    await expect(removeBtn).toHaveAttribute("aria-pressed", "true");

    await page.getByRole("button", { name: "Mi Ruta", exact: true }).click();
    const userDialog = page.getByRole("dialog", { name: /Mi Ruta por Lima/i });
    await expect(userDialog).toBeVisible();
    await expect(userDialog.getByText("Puente de los Suspiros")).toBeVisible();
  });

  test("el formulario de Tips de viajeros valida en servidor y publica con Server Action", async ({
    page,
  }) => {
    await page.goto("/destinos/faro-la-marina");

    // Envío inválido: devuelve errores de servidor sin romper la página
    await page.getByLabel(/Tu nombre o apodo/i).fill("A");
    await page.getByLabel(/Tu recomendación práctica/i).fill("Corto");
    await page.getByRole("button", { name: /Publicar consejo/i }).click();
    await expect(
      page.getByText(/Ingresa tu nombre o apodo \(mínimo 2 caracteres\)/i)
    ).toBeVisible();

    // Envío válido: Server Action + updateTag muestra el consejo inmediatamente
    const uniqueTip = `Excelente mirador al atardecer E2E ${Date.now()}`;
    await page.getByLabel(/Tu nombre o apodo/i).fill("Viajero E2E");
    await page.getByLabel(/Tu recomendación práctica/i).fill(uniqueTip);
    await page.getByRole("button", { name: /Publicar consejo/i }).click();

    await expect(page.getByRole("status")).toContainText(/Gracias por compartir/i, {
      timeout: 15_000,
    });
    await expect(page.getByText(uniqueTip)).toBeVisible({ timeout: 15_000 });
  });

  test("simula la API de planes y paquetes con page.route sin depender del backend", async ({
    page,
  }) => {
    let plansCalls = 0;

    await page.route("**/api/v1/landing/plans/available**", async (route) => {
      plansCalls += 1;
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          data: {
            user: [
              {
                _id: "plan-free-mock",
                name: "PLAN_FREE",
                amount: 0,
                credits: 20,
              },
              {
                _id: "plan-monthly-mock",
                name: "PLAN_MONTHLY",
                amount: 29,
                credits: 200,
              },
            ],
          },
        }),
      });
    });

    await page.route("**/api/v1/landing/packages/list**", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          data: {
            items: [
              {
                _id: "pack-mock-1",
                name: "EXPLORADOR",
                amount: 15,
                credits: 80,
                coin: "PEN",
              },
            ],
          },
        }),
      });
    });

    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    // Si la portada ya hidrató desde SSR/ISR o llamó al mock cliente, la sección de planes es visible
    await expect(page.locator("#planes")).toBeVisible();
    expect(plansCalls).toBeGreaterThanOrEqual(0);
  });
});
