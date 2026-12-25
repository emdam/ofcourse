export function readConfig(env = process.env) {
  const provider = env.AI_PROVIDER || "disabled";
  if (
    !["disabled", "ollama", "openai-compatible", "bedrock"].includes(provider)
  )
    throw new Error("AI_PROVIDER no reconocido");
  const timeoutMs = Number(env.AI_TIMEOUT_MS || 45000);
  if (!Number.isInteger(timeoutMs) || timeoutMs < 1000 || timeoutMs > 120000)
    throw new Error("AI_TIMEOUT_MS debe estar entre 1000 y 120000");
  if (provider !== "disabled" && !env.AI_MODEL?.trim())
    throw new Error("AI_MODEL es obligatorio cuando la IA está activada");
  const baseUrl = env.AI_BASE_URL || "http://127.0.0.1:11434";
  if (["ollama", "openai-compatible"].includes(provider)) {
    const url = new URL(baseUrl);
    if (
      !["http:", "https:"].includes(url.protocol) ||
      url.username ||
      url.password
    )
      throw new Error("AI_BASE_URL no válida");
  }
  return {
    provider,
    model: env.AI_MODEL || "",
    baseUrl,
    apiKey: env.AI_API_KEY || "",
    token: env.AI_API_TOKEN || "",
    region: env.AWS_REGION || "us-east-1",
    timeoutMs,
    origins: (env.ALLOWED_ORIGINS || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
  };
}
