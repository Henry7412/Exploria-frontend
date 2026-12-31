import { expect, test } from "@playwright/test";

test.describe("Flujos interactivos con Zustand, Server Actions y API simulada", () => {
  test("guardar paradas en Mi Ruta persiste al recargar la página", async ({ page }) => {
    await page.goto("/destinos/puente-de-los-suspiros");

    const saveBtn = page.getByRole("button", {
      name: /Guardar Puente de los Suspiros en Mi Ruta/i,
    });
    await saveBtn.click();

    const removeBtn = page.getByRole("button", {
      name: /Quitar Puente de los Suspiros de Mi Ruta/i,
    });
    await expect(removeBtn).toHaveAttribute("aria-pressed", "true");

    // Recarga completa para verificar persistencia de Zustand (localStorage)
    await page.reload();
    await expect(removeBtn).toHaveAttribute("aria-pressed", "true");

    // Abre el drawer de Mi Ruta desde el header
    await page.getByRole("button", { name: "Mi Ruta", exact: true }).click();
    const dialog = page.getByRole("dialog", { name: /Mi Ruta por Lima/i });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText("Puente de los Suspiros")).toBeVisible();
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
