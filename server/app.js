import Fastify from "fastify";
import cors from "@fastify/cors";
import rateLimit from "@fastify/rate-limit";
import { timingSafeEqual } from "node:crypto";
import { generateCards } from "./providers/index.js";
function authorized(header, token) {
  if (!token) return true;
  const expected = Buffer.from(`Bearer ${token}`);
  const actual = Buffer.from(header || "");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
export async function buildServer(
  config,
  { generate = generateCards, logger = false } = {},
) {
  const app = Fastify({ logger, bodyLimit: 4096, trustProxy: false });
  await app.register(cors, {
    origin: config.origins.length ? config.origins : false,
    methods: ["POST", "GET"],
  });
  await app.register(rateLimit, { max: 10, timeWindow: "1 minute" });
  app.get("/api/health", async () => ({
    ok: true,
    aiEnabled: config.provider !== "disabled",
  }));
  app.post(
    "/api/cards",
    {
      schema: {
        body: {
          type: "object",
          required: ["category", "count"],
          additionalProperties: false,
          properties: {
            category: {
              type: "string",
              minLength: 2,
              maxLength: 100,
              pattern: "\\S",
            },
            count: { type: "integer", minimum: 3, maximum: 30 },
          },
        },
      },
      preHandler: async (request, reply) => {
        if (request.body.category.trim().length < 2)
          return reply
            .code(400)
            .send({
              message: "La categoría debe tener al menos dos caracteres.",
            });
        if (!authorized(request.headers.authorization, config.token))
          return reply
            .code(401)
            .send({ message: "La clave de acceso al servicio no es válida." });
      },
    },
    async (request, reply) => {
      reply.header("Cache-Control", "no-store");
      if (config.provider === "disabled")
        return reply
          .code(503)
          .send({
            message:
              "La generación con IA está desactivada. Usá el mazo incluido.",
          });
      try {
        return {
          cards: await generate(config, {
            ...request.body,
            category: request.body.category.trim(),
          }),
        };
      } catch (error) {
        request.log.error({ name: error.name }, "AI generation failed");
        return reply
          .code(["TimeoutError", "AbortError"].includes(error.name) ? 504 : 502)
          .send({
            message:
              "No pudimos generar las tarjetas. Probá otra vez o usá el mazo incluido.",
          });
      }
    },
  );
  app.setErrorHandler((error, request, reply) => {
    if (error.validation)
      return reply
        .code(400)
        .send({
          message:
            "Revisá la categoría (2 a 100 caracteres) y la cantidad (3 a 30).",
        });
    const status = error.statusCode || 500;
    return reply
      .code(status)
      .send({
        message:
          status === 429
            ? "Demasiadas solicitudes. Esperá un minuto y volvé a intentar."
            : status < 500
              ? "La solicitud no es válida."
              : "El servicio no está disponible.",
      });
  });
  return app;
}
