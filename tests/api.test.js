import test from "node:test";
import assert from "node:assert/strict";
import { buildServer } from "../server/app.js";
import { readConfig } from "../server/config.js";
import { parseCards, generateCards } from "../server/providers/index.js";
const input = { category: "Verano argentino", count: 3 };
async function make(
  config = {},
  generate = async () => ["Pileta", "Mosquito", "Reposera"],
) {
  return buildServer({ ...readConfig({}), ...config }, { generate });
}
test("API desactivada por defecto y sin dependencia del proveedor", async (t) => {
  const app = await make();
  t.after(() => app.close());
  assert.equal(
    (await app.inject({ method: "POST", url: "/api/cards", payload: input }))
      .statusCode,
    503,
  );
  assert.deepEqual((await app.inject("/api/health")).json(), {
    ok: true,
    aiEnabled: false,
  });
});
test("API valida entrada, token y contrato de salida", async (t) => {
  const app = await make({ provider: "ollama", token: "test-only" });
  t.after(() => app.close());
  assert.equal(
    (await app.inject({ method: "POST", url: "/api/cards", payload: input }))
      .statusCode,
    401,
  );
  const headers = { authorization: "Bearer test-only" };
  assert.equal(
    (
      await app.inject({
        method: "POST",
        url: "/api/cards",
        headers,
        payload: { ...input, count: 500 },
      })
    ).statusCode,
    400,
  );
  assert.equal(
    (
      await app.inject({
        method: "POST",
        url: "/api/cards",
        headers,
        payload: { ...input, category: "  " },
      })
    ).statusCode,
    400,
  );
  const response = await app.inject({
    method: "POST",
    url: "/api/cards",
    headers,
    payload: input,
  });
  assert.equal(response.statusCode, 200);
  assert.deepEqual(response.json(), {
    cards: ["Pileta", "Mosquito", "Reposera"],
  });
  assert.equal(response.headers["cache-control"], "no-store");
});
test("errores del proveedor no filtran detalles privados", async (t) => {
  const app = await make({ provider: "ollama" }, async () => {
    throw new Error("secret-upstream-url");
  });
  t.after(() => app.close());
  const response = await app.inject({
    method: "POST",
    url: "/api/cards",
    payload: input,
  });
  assert.equal(response.statusCode, 502);
  assert.ok(!response.body.includes("secret"));
});
test("se aplica límite de frecuencia", async (t) => {
  const app = await make();
  t.after(() => app.close());
  for (let n = 0; n < 10; n++) await app.inject("/api/health");
  assert.equal((await app.inject("/api/health")).statusCode, 429);
});
test("la salida del modelo acepta JSON delimitado y elimina duplicados y HTML", () => {
  assert.deepEqual(
    parseCards(
      '```json\n{"cards":["Avión","avion","<script>","Luna","Sol"]}\n```',
      3,
    ),
    ["Avión", "Luna", "Sol"],
  );
  assert.throws(() => parseCards('{"cards":["Luna","lúna"]}', 3));
  assert.throws(() => parseCards("No soy JSON", 3));
});
test("configuración inválida falla antes de abrir el servidor", () => {
  assert.throws(() => readConfig({ AI_PROVIDER: "unknown" }));
  assert.throws(() => readConfig({ AI_PROVIDER: "ollama" }));
  assert.throws(() =>
    readConfig({
      AI_PROVIDER: "ollama",
      AI_MODEL: "x",
      AI_BASE_URL: "file:///tmp/x",
    }),
  );
});
test("adaptador Ollama envía contrato y devuelve tarjetas del servidor simulado", async (t) => {
  const { createServer } = await import("node:http");
  let requestBody;
  const upstream = createServer((req, res) => {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => {
      requestBody = JSON.parse(body);
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(
        JSON.stringify({
          message: {
            content: JSON.stringify({
              cards: ["Pileta", "Mosquito", "Reposera"],
            }),
          },
        }),
      );
    });
  });
  await new Promise((resolve) => upstream.listen(0, "127.0.0.1", resolve));
  t.after(() => new Promise((resolve) => upstream.close(resolve)));
  const config = readConfig({
    AI_PROVIDER: "ollama",
    AI_MODEL: "fake-model",
    AI_BASE_URL: `http://127.0.0.1:${upstream.address().port}`,
  });
  assert.deepEqual(await generateCards(config, input), [
    "Pileta",
    "Mosquito",
    "Reposera",
  ]);
  assert.equal(requestBody.stream, false);
  assert.equal(requestBody.model, "fake-model");
});
