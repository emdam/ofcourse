import test from "node:test";
import assert from "node:assert/strict";
import { createScreenWakeLock } from "../src/screen-wake-lock.js";

class Lock extends EventTarget {
  released = false;
  releases = 0;
  async release() {
    if (this.released) return;
    this.released = true;
    this.releases++;
    this.dispatchEvent(new Event("release"));
  }
}

function fixture(customRequest) {
  const states = [];
  const locks = [];
  let visible = true;
  let requests = 0;
  const controller = createScreenWakeLock({
    request:
      customRequest ||
      (async (type) => {
        assert.equal(type, "screen");
        requests++;
        const lock = new Lock();
        locks.push(lock);
        return lock;
      }),
    isVisible: () => visible,
    onChange: (status) => states.push(status),
  });
  return {
    controller,
    states,
    locks,
    requests: () => requests,
    setVisible: (next) => {
      visible = next;
    },
  };
}

test("la pantalla queda despierta solo durante la actividad, sin pedidos duplicados", async () => {
  const f = fixture();
  await f.controller.setActive(false);
  assert.equal(f.requests(), 0);
  await f.controller.setActive(true);
  await f.controller.setActive(true);
  await f.controller.refresh();
  assert.equal(f.requests(), 1);
  assert.equal(f.states.at(-1), "active");
  await f.controller.setActive(false);
  assert.equal(f.locks[0].releases, 1);
  assert.equal(f.states.at(-1), "idle");
});

test("libera un permiso que llega después de terminar la ronda", async () => {
  let resolve;
  const f = fixture(
    () =>
      new Promise((done) => {
        resolve = done;
      }),
  );
  const request = f.controller.setActive(true);
  await Promise.resolve();
  await f.controller.setActive(false);
  const late = new Lock();
  resolve(late);
  await request;
  assert.equal(late.releases, 1);
  assert.equal(f.states.includes("active"), false);
  assert.equal(f.states.at(-1), "idle");
});

test("al ocultarse libera y al volver visible recupera el bloqueo si sigue la ronda", async () => {
  const f = fixture();
  await f.controller.setActive(true);
  f.setVisible(false);
  await f.controller.refresh();
  assert.equal(f.locks[0].released, true);
  f.setVisible(true);
  await f.controller.refresh();
  assert.equal(f.requests(), 2);
  assert.equal(f.states.at(-1), "active");
  await f.controller.setActive(false);
  f.setVisible(false);
  await f.controller.refresh();
  f.setVisible(true);
  await f.controller.refresh();
  assert.equal(f.requests(), 2);
});

test("si el sistema revoca el permiso, avisa y solo reintenta al recuperar la página", async () => {
  const f = fixture();
  await f.controller.setActive(true);
  await f.locks[0].release();
  assert.equal(f.states.at(-1), "unavailable");
  await f.controller.setActive(true);
  assert.equal(f.requests(), 1);
  await f.controller.refresh();
  assert.equal(f.requests(), 2);
  assert.equal(f.states.at(-1), "active");
});

test("un rechazo no rompe el juego ni genera un ciclo de solicitudes", async () => {
  let requests = 0;
  const f = fixture(async () => {
    requests++;
    throw new Error("denied");
  });
  await f.controller.setActive(true);
  await f.controller.setActive(true);
  assert.equal(requests, 1);
  assert.equal(f.states.at(-1), "unavailable");
  await f.controller.refresh();
  assert.equal(requests, 2);
  await f.controller.setActive(false);
  assert.equal(f.states.at(-1), "idle");
  const states = [];
  const unsupported = createScreenWakeLock({
    isVisible: () => true,
    onChange: (value) => states.push(value),
  });
  await unsupported.setActive(true);
  assert.deepEqual(states, ["unavailable"]);
});

test("pagehide libera y pageshow solo recupera una actividad vigente", async () => {
  const f = fixture();
  await f.controller.setActive(true);
  await f.controller.suspend();
  assert.equal(f.locks[0].released, true);
  await f.controller.refresh();
  assert.equal(f.requests(), 1);
  await f.controller.resume();
  assert.equal(f.requests(), 2);
  await f.controller.suspend();
  await f.controller.setActive(false);
  await f.controller.resume();
  assert.equal(f.requests(), 2);
});

test("una ronda nueva reintenta aunque siga pendiente el rechazo de la anterior", async () => {
  let reject;
  let calls = 0;
  const fresh = new Lock();
  const f = fixture(() =>
    ++calls === 1
      ? new Promise((_, fail) => {
          reject = fail;
        })
      : Promise.resolve(fresh),
  );
  const pending = f.controller.setActive(true);
  await Promise.resolve();
  await f.controller.setActive(false);
  void f.controller.setActive(true);
  reject(new Error("old request denied"));
  await pending;
  assert.equal(calls, 2);
  assert.equal(f.states.at(-1), "active");
  await f.controller.setActive(false);
  assert.equal(fresh.released, true);
});
