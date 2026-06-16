import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().default("file:./data/workbench.db"),
  AI_PROVIDER: z.enum(["mock", "openai"]).default("mock"),
  OPENAI_API_KEY: z.string().optional(),
  OPENAI_MODEL: z.string().default("gpt-4.1-mini"),
  SERVER_PORT: z.coerce.number().default(8787),
  WEB_ORIGIN: z.string().default("http://localhost:5173")
});

export const env = envSchema.parse(process.env);
