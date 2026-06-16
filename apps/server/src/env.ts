import { existsSync, readFileSync } from "node:fs";
import { dirname, join, parse } from "node:path";
import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().default("file:./data/workbench.db"),
  AI_PROVIDER: z.enum(["mock", "openai"]).default("mock"),
  OPENAI_API_KEY: z.string().optional(),
  OPENAI_MODEL: z.string().default("gpt-4.1-mini"),
  SERVER_PORT: z.coerce.number().default(8787),
  WEB_ORIGIN: z.string().default("http://localhost:5173")
});

function stripEnvQuotes(value: string) {
  const trimmed = value.trim();
  const quote = trimmed[0];

  if (
    (quote === "\"" || quote === "'") &&
    trimmed.endsWith(quote) &&
    trimmed.length >= 2
  ) {
    return trimmed.slice(1, -1);
  }

  return trimmed;
}

export function loadEnvFile(
  filepath = ".env",
  target: NodeJS.ProcessEnv = process.env
) {
  if (!existsSync(filepath)) return;

  const content = readFileSync(filepath, "utf8");

  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    const separatorIndex = trimmed.indexOf("=");
    if (separatorIndex === -1) continue;

    const key = trimmed.slice(0, separatorIndex).trim();
    const value = stripEnvQuotes(trimmed.slice(separatorIndex + 1));
    if (!key || target[key] !== undefined) continue;

    target[key] = value;
  }
}

export function findEnvFile(startDirectory = process.cwd()) {
  let currentDirectory = startDirectory;

  while (true) {
    const candidate = join(currentDirectory, ".env");
    if (existsSync(candidate)) return candidate;

    const parentDirectory = dirname(currentDirectory);
    if (parentDirectory === currentDirectory || currentDirectory === parse(currentDirectory).root) {
      return undefined;
    }

    currentDirectory = parentDirectory;
  }
}

loadEnvFile(findEnvFile());

export const env = envSchema.parse(process.env);
