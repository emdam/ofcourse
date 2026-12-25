import { test, expect } from "@playwright/test";

async function mockScreenLock(page, behavior = "allow") {
  await page.addInitScript((behavior) => {
    window.screenLockEvents = [];
    let visible = true;
    Object.defineProperty(document, "visibilityState", {
      get: () => (visible ? "visible" : "hidden"),
      configurable: true,
    });
    window.setPageVisible = (next) => {
      visible = next;
      document.dispatchEvent(new Event("visibilitychange"));
    };
    Object.defineProperty(navigator, "wakeLock", {
      configurable: true,
      value:
        behavior === "unsupported"
          ? undefined
          : {
              async request(type) {
                window.screenLockEvents.push("request:" + type);
                if (behavior === "deny")
                  throw new DOMException("Denied", "NotAllowedError");
                const sentinel = new EventTarget();
                sentinel.released = false;
                sentinel.release = async () => {
                  if (sentinel.released) return;
                  sentinel.released = true;
                  window.screenLockEvents.push("release");
                  sentinel.dispatchEvent(new Event("release"));
                };
                return sentinel;
              },
            },
    });
  }, behavior);
}

async function startTimer(page) {
  await page.goto("./");
  await page.getByLabel("Tiempo por ronda").fill("10");
  await page
    .getByRole("button", { name: "Que empiece la coincidencia" })
    .click();
  await page.getByRole("button", { name: "Iniciar tiempo" }).click();
}

test("mantiene la pantalla encendida al iniciar y la libera al terminar el cronómetro", async ({
  page,
}) => {
  await mockScreenLock(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.clock.install();
  await page.goto("./");
  await page.getByLabel("Tiempo por ronda").fill("10");
  await page
    .getByRole("button", { name: "Que empiece la coincidencia" })
    .click();
  expect(await page.evaluate(() => window.screenLockEvents)).toEqual([]);
  await page.getByRole("button", { name: "Iniciar tiempo" }).click();
  await expect(page.locator("#screen-wake-status")).toContainText(
    "se mantiene encendida",
  );
  expect(await page.evaluate(() => window.screenLockEvents)).toEqual([
    "request:screen",
  ]);
  await page.screenshot({
    path: ".impeccable/review/screen-awake-mobile.png",
    fullPage: true,
  });
  await page.clock.fastForward(11000);
  await expect(page.getByText("¡Tiempo, mi amor!")).toBeVisible();
  expect(await page.evaluate(() => window.screenLockEvents)).toEqual([
    "request:screen",
    "release",
  ]);
  await expect(page.locator("#screen-wake-status")).toBeHidden();
  await page.getByRole("button", { name: "Siguiente ronda" }).click();
  await page.getByRole("button", { name: "Iniciar tiempo" }).click();
  await expect(page.locator("#screen-wake-status")).toContainText(
    "se mantiene encendida",
  );
  expect(await page.evaluate(() => window.screenLockEvents)).toEqual([
    "request:screen",
    "release",
    "request:screen",
  ]);
});

test("recupera el bloqueo al volver a la app y al restaurar una ronda, sin mantenerlo tras vencer", async ({
  page,
}) => {
  await mockScreenLock(page);
  await page.clock.install();
  await startTimer(page);
  await expect(page.locator("#screen-wake-status")).toContainText(
    "se mantiene encendida",
  );
  await page.evaluate(() => window.setPageVisible(false));
  await expect
    .poll(() => page.evaluate(() => window.screenLockEvents.at(-1)))
    .toBe("release");
  await page.evaluate(() => window.setPageVisible(true));
  await expect(page.locator("#screen-wake-status")).toContainText(
    "se mantiene encendida",
  );
  expect(await page.evaluate(() => window.screenLockEvents)).toEqual([
    "request:screen",
    "release",
    "request:screen",
  ]);
  await page.reload();
  await expect(page.locator("#screen-wake-status")).toContainText(
    "se mantiene encendida",
  );
  expect(await page.evaluate(() => window.screenLockEvents)).toEqual([
    "request:screen",
  ]);
  await page.evaluate(() => window.setPageVisible(false));
  await page.clock.fastForward(11000);
  await page.evaluate(() => window.setPageVisible(true));
  await expect(page.getByText("¡Tiempo, mi amor!")).toBeVisible();
  expect(await page.evaluate(() => window.screenLockEvents)).toEqual([
    "request:screen",
    "release",
  ]);
});

for (const behavior of ["deny", "unsupported"]) {
  test(`el cronómetro sigue funcionando y avisa si wake lock está ${behavior}`, async ({
    page,
  }) => {
    await mockScreenLock(page, behavior);
    await page.clock.install();
    await startTimer(page);
    await expect(page.locator("#screen-wake-status")).toContainText(
      "no pudo mantener",
    );
    await page.clock.fastForward(11000);
    await expect(page.getByText("¡Tiempo, mi amor!")).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Siguiente ronda" }),
    ).toBeVisible();
  });
}
