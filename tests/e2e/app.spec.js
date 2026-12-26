import { test, expect } from "@playwright/test";
import { cardIllustration, illustratedWords } from "../../src/card-art.js";
async function completeRound(page) {
  await page.getByRole("button", { name: "Iniciar" }).click();
  await page.evaluate(() => {
    const game = JSON.parse(localStorage.getItem("ofcourse-session"));
    game.deadline = Date.now() - 1000;
    localStorage.setItem("ofcourse-session", JSON.stringify(game));
  });
  await page.reload();
  await expect(page.getByText("¡Tiempo!")).toBeVisible();
}
test("juego completo con tres tarjetas únicas, tiempo y puntajes en papel", async ({
  page,
}) => {
  await page.goto("./");
  await page.getByLabel("Tiempo por ronda").fill("10");
  await page
    .getByRole("button", { name: "Jugar" })
    .click();
  const words = [];
  for (let round = 1; round <= 3; round++) {
    await expect(page.getByText(`Ronda ${round}/3`)).toBeVisible();
    words.push(await page.locator(".card-word").innerText());
    await completeRound(page);
    await page
      .getByRole("button", {
        name: round === 3 ? "Terminar partida" : "Siguiente ronda",
      })
      .click();
  }
  await expect(
    page.getByRole("heading", { name: "Fin de partida" }),
  ).toBeVisible();
  expect(new Set(words).size).toBe(3);
});
test("recupera partida y conserva fecha real del cronómetro tras recargar", async ({
  page,
}) => {
  await page.goto("./");
  await page
    .getByRole("button", { name: "Jugar" })
    .click();
  const word = await page.locator(".card-word").innerText();
  await page.getByRole("button", { name: "Iniciar" }).click();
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
    page.getByRole("heading", { name: "Preparar partida" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Jugar" })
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
  for (const asset of ["brand/diva-party.png", "brand/ribbon.svg"]) {
    const response = await page.evaluate(async (asset) => {
      const response = await fetch(new URL(asset, document.baseURI));
      return { ok: response.ok, size: (await response.arrayBuffer()).byteLength };
    }, asset);
    expect(response.ok).toBe(true);
    expect(response.size).toBeGreaterThan(100);
  }
});
test("selección vacía muestra error y reglas contienen restricciones y PDF", async ({
  page,
}) => {
  await page.goto("./");
  await page.getByRole("button", { name: "Configurar" }).click();
  await page.getByLabel("Todas", { exact: true }).uncheck();
  await expect(page.getByRole("button", { name: "Listo", exact: true })).toBeDisabled();
  await expect(page.getByText("Elegí al menos una categoría.")).toBeVisible();
  await page.getByRole("button", { name: "Cerrar categorías" }).click();
  await page.getByRole("link", { name: "Reglas" }).click();
  await expect(
    page.getByText("Una sola palabra por respuesta.", { exact: false }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Planilla", exact: true }).click();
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
  await page.setViewportSize({ width: 1024, height: 1536 });
  await page.screenshot({ path: ".impeccable/review/party-comp.png", fullPage: true });
  await page.setViewportSize({ width: 1366, height: 950 });
  await page.screenshot({
    path: ".impeccable/review/desktop.png",
    fullPage: true,
  });
  await page
    .getByRole("button", { name: "Jugar" })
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
  await page.setViewportSize({ width: 1200, height: 1000 });
  await page.setContent(`<html lang="es"><head><style>
    :root { --ink:#320a2a; --wine:#320a2a; --paper:#fff9ed; --yellow:#f8c51e; --pink:#f0b0a7; --teal:#088683; }
    body { background:#fff0ce; color:var(--ink); font-family:Arial,sans-serif; margin:24px; }
    h1 { font-size:22px; } main { display:grid; grid-template-columns:repeat(6,1fr); gap:14px; }
    figure { background:var(--paper); border:2px solid var(--ink); border-radius:10px; margin:0; padding:10px; text-align:center; }
    svg { width:146px; height:145px; display:block; margin:auto; } figcaption { font-size:15px; padding-top:8px; }
  </style></head><body><h1>OfCourse · 24 ilustraciones del catálogo</h1><main>${illustratedWords.map((word) => `<figure>${cardIllustration(word)}<figcaption>${word}</figcaption></figure>`).join("")}</main></body></html>`);
  await page.screenshot({ path: ".impeccable/review/card-art-gallery.png", fullPage: true });
  expect(errors).toEqual([]);
});

test("IA opcional genera una categoría personalizada y muestra texto seguro", async ({
  page,
}) => {
  await page.route("**/config.json", (route) =>
    route.fulfill({ json: { ai: { enabled: true, endpoint: "/api/cards" } } }),
  );
  await page.route("**/api/cards", (route) =>
    route.fulfill({
      json: {
        cards: [
          "Pileta",
          "Mosquito",
          "Reposera",
          "Vereda",
          "Helado",
          "Ventilador",
          "Siesta",
          "Playa",
          "Río",
          "Calor",
          "Sombrilla",
          "Ojotas",
        ],
      },
    }),
  );
  await page.goto("./");
  await page.getByRole("button", { name: "Crear con IA" }).click();
  await page.getByLabel("Inventá tu categoría").fill("Verano argentino");
  await page
    .getByRole("button", { name: "Jugar" })
    .click();
  await expect(page.locator(".card-word")).toHaveText("Pileta");
  await expect(page.locator(".card-category")).toHaveText("Verano argentino");
  await page
    .getByRole("button", { name: "Cambiar tarjeta", exact: true })
    .click();
  await expect(page.locator(".card-word")).not.toHaveText("Pileta");
  await expect(page.locator(".card-category")).toHaveText("Verano argentino");
});
test("pantalla pequeña y modo clásico público sin opción IA", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 650 });
  await page.goto("./");
  await page.screenshot({ path: ".impeccable/review/party-320.png", fullPage: true });
  await expect(page.getByRole("button", { name: "Crear con IA" })).toHaveCount(
    0,
  );
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("cambia personajes sin repetir, conserva el cambio al recargar y bloquea el botón con el reloj corriendo", async ({
  page,
}) => {
  await page.goto("./");
  await page.getByRole("button", { name: "Configurar" }).click();
  await page.getByLabel("Todas", { exact: true }).uncheck();
  await page.getByLabel("Personajes argentinos", { exact: true }).check();
  await page.getByRole("button", { name: "Listo", exact: true }).click();
  await page.getByLabel("Tiempo por ronda").fill("10");
  await page
    .getByRole("button", { name: "Jugar" })
    .click();
  const seen = new Set([await page.locator(".card-word").innerText()]);
  const change = page.getByRole("button", {
    name: "Cambiar tarjeta",
    exact: true,
  });
  for (let i = 0; i < 3; i++) {
    await expect(change).toBeEnabled();
    await change.click();
    const next = await page.locator(".card-word").innerText();
    expect(seen.has(next)).toBe(false);
    seen.add(next);
    await expect(page.locator(".card-category")).toHaveText(
      "Personajes argentinos",
    );
    await expect(page.getByText("Ronda 1/3")).toBeVisible();
  }
  const word = await page.locator(".card-word").innerText();
  await page.reload();
  await expect(page.locator(".card-word")).toHaveText(word);
  await page.getByRole("button", { name: "Iniciar" }).click();
  await expect(change).toBeDisabled();
  await page.evaluate(() => {
    const game = JSON.parse(localStorage.getItem("ofcourse-session"));
    game.deadline = Date.now() - 1000;
    localStorage.setItem("ofcourse-session", JSON.stringify(game));
  });
  await page.reload();
  await expect(change).toBeEnabled();
  await change.click();
  await expect(page.locator("#countdown")).toHaveText("00:10");
  await expect(
    page.getByRole("button", { name: "Iniciar" }),
  ).toBeVisible();
  await expect(page.getByText("Ronda 1/3")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Siguiente ronda" }),
  ).toHaveCount(0);
});
test("el cambio de tarjeta también funciona sin conexión", async ({
  page,
  context,
}) => {
  await page.goto("./");
  await expect(page.locator("#offline-status")).toContainText(
    "Lista para jugar sin conexión",
    { timeout: 20000 },
  );
  await page
    .getByRole("button", { name: "Jugar" })
    .click();
  const before = await page.locator(".card-word").innerText();
  await context.setOffline(true);
  await page
    .getByRole("button", { name: "Cambiar tarjeta", exact: true })
    .click();
  await expect(page.locator(".card-word")).not.toHaveText(before);
  const changed = await page.locator(".card-word").innerText();
  await page.reload();
  await expect(page.locator(".card-word")).toHaveText(changed);
});

test("permite cambiar tarjetas en partidas guardadas por la versión anterior", async ({
  page,
}) => {
  await page.goto("./");
  await page
    .getByRole("button", { name: "Jugar" })
    .click();
  const before = await page.locator(".card-word").innerText();
  await page.evaluate(() => {
    const game = JSON.parse(localStorage.getItem("ofcourse-session"));
    delete game.remainingCards;
    delete game.source;
    localStorage.setItem("ofcourse-session", JSON.stringify(game));
  });
  await page.reload();
  const change = page.getByRole("button", {
    name: "Cambiar tarjeta",
    exact: true,
  });
  await expect(change).toBeEnabled();
  await change.click();
  await expect(page.locator(".card-word")).not.toHaveText(before);
  await expect(page.getByText("Ronda 1/3")).toBeVisible();
});

test("panel de categorías confirma cambios, descarta al cerrar y recupera el foco", async ({ page }) => {
  await page.goto("./");
  const configure = page.getByRole("button", { name: "Configurar" });
  await configure.click();
  await expect(page.getByRole("dialog", { name: "Categorías" })).toBeVisible();
  await page.getByLabel("Todas", { exact: true }).uncheck();
  await page.getByLabel("Bien de acá", { exact: true }).check();
  await expect(page.locator("#draft-count")).toHaveText("1 de 9 elegidas");
  await page.screenshot({ path: ".impeccable/review/categories-mobile.png", fullPage: true });
  await page.keyboard.press("Escape");
  await expect(configure).toBeFocused();
  await expect(page.locator("#category-count")).toHaveText("9 de 9 elegidas");
  await configure.click();
  await page.getByLabel("Todas", { exact: true }).uncheck();
  await page.getByLabel("Bien de acá", { exact: true }).check();
  await page.getByRole("button", { name: "Listo", exact: true }).click();
  await expect(page.locator("#category-count")).toHaveText("1 de 9 elegidas");
  await page.reload();
  await expect(page.locator("#category-count")).toHaveText("1 de 9 elegidas");
});

test("salir usa confirmación integrada y el reloj puede vencer con el diálogo abierto", async ({ page }) => {
  await page.clock.install();
  await page.goto("./");
  await page.getByLabel("Tiempo por ronda").fill("10");
  await page.getByRole("button", { name: "Jugar", exact: true }).click();
  await page.getByRole("button", { name: "Iniciar", exact: true }).click();
  await page.getByRole("button", { name: "Salir de la partida", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "¿Salir de la partida?" })).toBeVisible();
  await page.clock.fastForward(11000);
  await page.getByRole("button", { name: "Seguir", exact: true }).click();
  await expect(page.getByText("¡Tiempo!", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Salir de la partida", exact: true }).click();
  await page.getByRole("button", { name: "Salir", exact: true }).click();
  await expect(page.getByRole("button", { name: "Jugar", exact: true })).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("ofcourse-session"))).toBeNull();
});

test("las ilustraciones exactas funcionan offline y los conceptos abstractos conservan la carta tipográfica", async ({ page, context }) => {
  await page.goto("./");
  await expect(page.locator("#offline-status")).toContainText("Lista para jugar sin conexión", { timeout: 20000 });
  await page.getByRole("button", { name: "Jugar", exact: true }).click();
  await page.evaluate(() => {
    const session = JSON.parse(localStorage.getItem("ofcourse-session"));
    session.cards[0] = { word: "Luna", category: "Aire libre" };
    session.remainingCards = [{ word: "Insomnio", category: "La vida misma" }];
    localStorage.setItem("ofcourse-session", JSON.stringify(session));
  });
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator(".card-art")).toBeVisible();
  await expect(page.locator(".card-word")).toHaveText("Luna");
  await page.screenshot({ path: ".impeccable/review/illustrated-mobile.png", fullPage: true });
  await page.getByRole("button", { name: "Cambiar tarjeta", exact: true }).click();
  await expect(page.locator(".card-word")).toHaveText("Insomnio");
  await expect(page.locator(".card-art")).toHaveCount(0);
  await expect(page.locator(".type-card")).toBeVisible();
});


test("el pie queda abajo en pantallas altas y no tapa el contenido largo", async ({ page }) => {
  for (const size of [{ width: 390, height: 844 }, { width: 1440, height: 1100 }]) {
    await page.setViewportSize(size);
    await page.goto("./");
    const bounds = await page.locator(".site-footer").boundingBox();
    expect(Math.abs(bounds.y + bounds.height - size.height)).toBeLessThanOrEqual(1);
  }
  await page.getByRole("link", { name: "Reglas", exact: true }).click();
  await expect(page.getByRole("heading", { name: /Así de simple/ })).toBeVisible();
  const footer = await page.locator(".site-footer").boundingBox();
  const main = await page.locator("main").boundingBox();
  expect(footer.y).toBeGreaterThanOrEqual(main.y + main.height - 1);
});


test("la información de categorías se despliega sin cambiar la selección y se usa con teclado", async ({ page }) => {
  await page.goto("./");
  await page.getByRole("button", { name: "Configurar", exact: true }).click();
  const first = page.getByRole("button", { name: "Sobre Bien de acá", exact: true });
  await first.focus();
  await first.press("Enter");
  await expect(first).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByRole("region", { name: "Sobre Bien de acá", exact: true })).toContainText("Mate, Empanada, Obelisco");
  await expect(page.getByLabel("Bien de acá", { exact: true })).toBeChecked();
  await expect(page.locator("#draft-count")).toHaveText("9 de 9 elegidas");
  await page.screenshot({ path: ".impeccable/review/category-help-mobile.png", fullPage: true, animations: "disabled" });
  const details = await page.getByRole("region", { name: "Sobre Bien de acá", exact: true }).boundingBox();
  expect(details.x).toBeGreaterThanOrEqual(0);
  expect(details.x + details.width).toBeLessThanOrEqual(390);
  const second = page.getByRole("button", { name: "Sobre Comer y tomar", exact: true });
  await second.click();
  await expect(first).toHaveAttribute("aria-expanded", "false");
  await expect(second).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByRole("region", { name: "Sobre Bien de acá", exact: true })).toBeHidden();
  await second.click();
  await expect(second).toHaveAttribute("aria-expanded", "false");
  await page.getByRole("button", { name: "Sobre Personajes argentinos", exact: true }).click();
  await expect(page.getByRole("region", { name: "Sobre Personajes argentinos", exact: true })).toContainText("Minguito");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Configurar", exact: true })).toBeFocused();
  await expect(page.locator("#category-count")).toHaveText("9 de 9 elegidas");
});

test("la ayuda y las ilustraciones nuevas siguen disponibles sin conexión", async ({ page, context }) => {
  await page.goto("./");
  await expect(page.locator("#offline-status")).toContainText("Lista para jugar sin conexión", { timeout: 20000 });
  await context.setOffline(true);
  await page.reload();
  await page.getByRole("button", { name: "Configurar", exact: true }).click();
  await page.getByRole("button", { name: "Sobre Aire libre", exact: true }).click();
  await expect(page.getByRole("region", { name: "Sobre Aire libre", exact: true })).toContainText("Luna, Bosque, Mariposa");
  await page.getByRole("button", { name: "Cerrar categorías" }).click();
  await page.getByRole("button", { name: "Jugar", exact: true }).click();
  await page.evaluate(() => {
    const session = JSON.parse(localStorage.getItem("ofcourse-session"));
    session.cards[0] = { word: "Empanada", category: "Bien de acá" };
    localStorage.setItem("ofcourse-session", JSON.stringify(session));
  });
  await page.reload();
  await expect(page.locator(".card-word")).toHaveText("Empanada");
  await expect(page.locator(".playing-card .card-art")).toBeVisible();
  await page.screenshot({ path: ".impeccable/review/new-illustration-mobile.png", fullPage: true, animations: "disabled" });
});

test("la configuración se alinea y cartas con Jugar forman un bloque accesible", async ({ page }) => {
  await page.goto("./");
  await page.evaluate(() => document.fonts.ready);
  const bounds = await page.evaluate(() => {
    const box = (selector) => {
      const rect = document.querySelector(selector).getBoundingClientRect();
      return { top: rect.top, bottom: rect.bottom, center: rect.top + rect.height / 2 };
    };
    return {
      title: box(".category-summary h2"), configure: box("#configure-categories"),
      count: box("#category-count"), options: box(".setup-options"),
      deck: box(".home-deck"), play: box(".home-play-block button[type=submit]"),
      label: box(".duration-row label"), duration: box(".duration-control"), footer: box(".site-footer"),
    };
  });
  expect(Math.abs(bounds.title.center - bounds.configure.center)).toBeLessThan(2);
  expect(bounds.count.top).toBeGreaterThan(bounds.title.bottom);
  expect(Math.abs(bounds.label.center - bounds.duration.center)).toBeLessThan(2);
  expect(bounds.deck.top).toBeGreaterThan(bounds.options.bottom);
  expect(bounds.play.top - bounds.deck.bottom).toBeGreaterThanOrEqual(12);
  expect(bounds.play.top - bounds.deck.bottom).toBeLessThanOrEqual(24);
  expect(bounds.play.bottom).toBeLessThan(bounds.footer.top);
  await page.setViewportSize({ width: 320, height: 568 });
  await page.screenshot({ path: ".impeccable/review/home-small.png", fullPage: true });
  await expect(page.getByRole("button", { name: "Jugar", exact: true })).toBeInViewport();
  await page.getByRole("button", { name: "Configurar", exact: true }).click();
  await page.getByRole("button", { name: "Sobre Personajes argentinos", exact: true }).click();
  await expect(page.getByRole("region", { name: "Sobre Personajes argentinos", exact: true })).toBeInViewport();
  await expect(page.getByRole("button", { name: "Listo", exact: true })).toBeInViewport();
});
