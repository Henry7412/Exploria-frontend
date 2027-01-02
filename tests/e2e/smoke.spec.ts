import { expect, test } from "@playwright/test";

test.describe("Smoke público de ExplorIA @smoke", () => {
  test("la portada carga con título, navegación y secciones clave @smoke", async ({ page }) => {
    await page.goto("/");

    await expect(page).toHaveTitle(/ExplorIA/i);
    await expect(page.getByRole("navigation")).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("las rutas dinámicas SSG/PPR de destinos y gastronomía abren directamente @smoke", async ({
    page,
  }) => {
    await page.goto("/destinos/puente-de-los-suspiros");
    await expect(page).toHaveTitle(/Puente de los Suspiros.*ExplorIA/i);
    await expect(
      page.getByRole("heading", { name: "Puente de los Suspiros", level: 1 })
    ).toBeVisible();

    await page.goto("/gastronomia/ceviche-limeno");
    await expect(page).toHaveTitle(/Ceviche Limeño.*ExplorIA/i);
    await expect(
      page.getByRole("heading", { name: "Ceviche Limeño", level: 1 })
    ).toBeVisible();
  });

  test("una URL inexistente muestra el 404 personalizado con enlace al inicio @smoke", async ({
    page,
  }) => {
    await page.goto("/destinos/lugar-que-no-existe");
    await expect(
      page.getByRole("heading", { name: /Esta ruta no está en nuestro mapa/i })
    ).toBeVisible();

    await page.getByRole("link", { name: /Volver al inicio/i }).click();
    await expect(page).toHaveURL(/\/$/);
  });

  test("sitemap.xml, robots.txt y manifest.webmanifest responden correctamente @smoke", async ({
    request,
  }) => {
    const robotsRes = await request.get("/robots.txt");
    expect(robotsRes.ok()).toBe(true);
    const robotsText = await robotsRes.text();
    expect(robotsText).toContain("Disallow: /admin/");
    expect(robotsText).toContain("Disallow: /auth/");

    const sitemapRes = await request.get("/sitemap.xml");
    expect(sitemapRes.ok()).toBe(true);
    const sitemapXml = await sitemapRes.text();
    expect(sitemapXml).toContain("/destinos/puente-de-los-suspiros");
    expect(sitemapXml).toContain("/gastronomia/ceviche-limeno");
    expect(sitemapXml).toContain("image:image");

    const manifestRes = await request.get("/manifest.webmanifest");
    expect(manifestRes.ok()).toBe(true);
    const manifestJson = (await manifestRes.json()) as { short_name?: string };
    expect(manifestJson.short_name).toBe("ExplorIA");
  });

  test("src/proxy.ts bloquea /admin sin sesión en servidor (307) y envía Security Headers @smoke", async ({
    request,
    page,
  }) => {
    const adminRes = await request.get("/admin", { maxRedirects: 0 });
    expect(adminRes.status()).toBe(307);
    expect(adminRes.headers()["location"]).toContain("/auth/login?next=%2Fadmin");

    const homeRes = await request.get("/");
    expect(homeRes.headers()["x-frame-options"]).toBe("DENY");
    expect(homeRes.headers()["x-content-type-options"]).toBe("nosniff");

    // Verificar en navegador que localStorage no guarda tokens y /auth/login tiene noindex
    await page.goto("/auth/login");
    const robotsMeta = await page.locator('meta[name="robots"]').getAttribute("content");
    expect(robotsMeta).toContain("noindex");
    const leaked = await page.evaluate(() => ({
      access: localStorage.getItem("accessToken"),
      refresh: localStorage.getItem("refreshToken"),
    }));
    expect(leaked.access).toBeNull();
    expect(leaked.refresh).toBeNull();
  });
});
