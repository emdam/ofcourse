import { readConfig } from "./config.js";
import { buildServer } from "./app.js";
const app = await buildServer(readConfig(), {
  logger: { redact: ["req.headers.authorization"] },
});
await app.listen({
  host: process.env.HOST || "127.0.0.1",
  port: Number(process.env.PORT || 3000),
});
for (const signal of ["SIGTERM", "SIGINT"])
  process.on(signal, async () => {
    await app.close();
    process.exit(0);
  });
