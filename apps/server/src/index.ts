import { createApp } from "./app";
import { env } from "./env";

const app = await createApp({
  databaseUrl: env.DATABASE_URL,
  aiProvider: env.AI_PROVIDER,
  openAiApiKey: env.OPENAI_API_KEY,
  openAiModel: env.OPENAI_MODEL,
  webOrigin: env.WEB_ORIGIN
});

await app.listen({ port: env.SERVER_PORT, host: "0.0.0.0" });
