import { test, expect } from "@playwright/test";
async function completeRound(page) {
  await page.getByRole("button", { name: "Iniciar tiempo" }).click();
  await page.evaluate(() => {
    const game = JSON.parse(localStorage.getItem("ofcourse-session"));
    game.deadline = Date.now() - 1000;
    localStorage.setItem("ofcourse-session", JSON.stringify(game));
  });
  await page.reload();
  await expect(page.getByText("¡Tiempo, mi amor!")).toBeVisible();
}
test("juego completo con tres tarjetas únicas, tiempo y puntajes en papel", async ({
  page,
}) => {
  await page.goto("./");
  await page.getByLabel("Tiempo por ronda").fill("10");
  await page
    .getByRole("button", { name: "Que empiece la coincidencia" })
    .click();
  const words = [];
  for (let round = 1; round <= 3; round++) {
    await expect(page.getByText(`Ronda ${round} de 3`)).toBeVisible();
    words.push(await page.locator(".card-word").innerText());
    await completeRound(page);
    await page
      .getByRole("button", {
        name: round === 3 ? "Terminar partida" : "Siguiente ronda",
      })
      .click();
  }
  await expect(
    page.getByRole("heading", { name: "¿Estaban en la misma?" }),
  ).toBeVisible();
  expect(new Set(words).size).toBe(3);
});
test("recupera partida y conserva fecha real del cronómetro tras recargar", async ({
  page,
}) => {
  await page.goto("./");
  await page
    .getByRole("button", { name: "Que empiece la coincidencia" })
    .click();
  const word = await page.locator(".card-word").innerText();
  await page.getByRole("button", { name: "Iniciar tiempo" }).click();
  const deadline = await page.evaluate(
    () => JSON.parse(localStorage.getItem("ofcourse-session")).deadline,
  );
  await page.reload();
  await expect(page.locator(".card-word")).toHaveText(word);
  expect(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem("ofcourse-session")).deadline,
    ),
  ).toBe(deadline);
});
test("abre y juega offline con catálogo, fuentes y PDF ya descargados", async ({
  page,
  context,
}) => {
  await page.goto("./");
  await expect(page.locator("#offline-status")).toContainText(
    "Lista para jugar sin conexión",
    { timeout: 20000 },
  );
  await context.setOffline(true);
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Pensá como tu gente." }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Que empiece la coincidencia" })
    .click();
  await expect(page.locator(".card-word")).toBeVisible();
  const result = await page.evaluate(async () => {
    const response = await fetch("./planilla-ofcourse-a4.pdf");
    return {
      ok: response.ok,
      type: response.headers.get("Content-Type"),
      size: (await response.arrayBuffer()).byteLength,
    };
  });
  expect(result.ok).toBe(true);
  expect(result.size).toBeGreaterThan(1000);
});
test("selección vacía muestra error y reglas contienen restricciones y PDF", async ({
  page,
}) => {
  await page.goto("./");
  for (const checkbox of await page.locator("[name=category]").all())
    await checkbox.uncheck();
  await page
    .getByRole("button", { name: "Que empiece la coincidencia" })
    .click();
  await expect(page.getByRole("alert")).toContainText("tres tarjetas");
  await page.getByRole("link", { name: "Cómo se juega" }).click();
  await expect(
    page.getByText("Una sola palabra por respuesta.", { exact: false }),
  ).toBeVisible();
  await page.getByRole("link", { name: "La planilla", exact: true }).click();
  await expect(
    page.getByRole("link", { name: "Descargar planilla PDF" }),
  ).toHaveAttribute("download", "OfCourse-planilla-A4.pdf");
});
test("capturas móvil y escritorio, sin overflow ni errores del navegador", async ({
  page,
}) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("./");
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({
    path: ".impeccable/review/mobile.png",
    fullPage: true,
  });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.setViewportSize({ width: 1366, height: 950 });
  await page.screenshot({
    path: ".impeccable/review/desktop.png",
    fullPage: true,
  });
  await page
    .getByRole("button", { name: "Que empiece la coincidencia" })
    .click();
  await page.waitForTimeout(550);
  await page.screenshot({
    path: ".impeccable/review/game-desktop.png",
    fullPage: true,
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(100);
  await page.screenshot({
    path: ".impeccable/review/game-mobile.png",
    fullPage: true,
  });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  expect(errors).toEqual([]);
});

test("IA opcional genera una categoría personalizada y muestra texto seguro", async ({
  page,
}) => {
  await page.route("**/config.json", (route) =>
    route.fulfill({ json: { ai: { enabled: true, endpoint: "/api/cards" } } }),
  );
  await page.route("**/api/cards", (route) =>
    route.fulfill({ json: { cards: ["Pileta", "Mosquito", "Reposera"] } }),
  );
  await page.goto("./");
  await page.getByRole("button", { name: "Crear con IA" }).click();
  await page.getByLabel("Inventá tu categoría").fill("Verano argentino");
  await page
    .getByRole("button", { name: "Que empiece la coincidencia" })
    .click();
  await expect(page.locator(".card-word")).toHaveText("Pileta");
  await expect(page.locator(".card-category")).toHaveText("Verano argentino");
});
test("pantalla pequeña y modo clásico público sin opción IA", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 650 });
  await page.goto("./");
  await expect(page.getByRole("button", { name: "Crear con IA" })).toHaveCount(
    0,
  );
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
