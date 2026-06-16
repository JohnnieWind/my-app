import cors from "@fastify/cors";
import Fastify from "fastify";
import { builtInModules } from "@workbench/modules";
import type { ModuleManifest } from "@workbench/core";
import { createDatabaseHandle, type AppDatabase } from "./db/client";
import type { AgentRuntime } from "./ai/agent-runtime";
import { MockAgentRuntime } from "./ai/mock-agent-runtime";
import { VercelAgentRuntime } from "./ai/vercel-agent-runtime";
import { registerAiRoutes } from "./api/ai-routes";
import { registerAppRoutes } from "./api/app-routes";
import { registerContentRoutes } from "./api/content-routes";
import { registerKnowledgeRoutes } from "./api/knowledge-routes";
import { registerProjectRoutes } from "./api/project-routes";

declare module "fastify" {
  interface FastifyInstance {
    db: AppDatabase;
    modules: readonly ModuleManifest[];
  }
}

export interface CreateAppOptions {
  databaseUrl: string;
  aiProvider: "mock" | "openai" | string;
  openAiApiKey?: string;
  openAiModel?: string;
  webOrigin?: string;
  agentRuntime?: AgentRuntime;
}

function createAgentRuntime(options: CreateAppOptions): AgentRuntime {
  if (options.agentRuntime) {
    return options.agentRuntime;
  }

  switch (options.aiProvider) {
    case "mock":
      return new MockAgentRuntime();
    case "openai":
      return new VercelAgentRuntime(options.openAiModel ?? "gpt-4.1-mini", options.openAiApiKey);
    default:
      throw new Error(`Unsupported AI provider: ${options.aiProvider}`);
  }
}

export async function createApp(options: CreateAppOptions) {
  const runtime = createAgentRuntime(options);
  const app = Fastify({ logger: false });
  const databaseHandle = createDatabaseHandle(options.databaseUrl);
  const db = databaseHandle.db;

  await app.register(cors, {
    origin: options.webOrigin ?? "http://localhost:5173"
  });

  app.decorate("db", db);
  app.decorate("modules", builtInModules);
  app.addHook("onClose", async () => databaseHandle.close());

  registerAppRoutes(app, builtInModules);
  registerKnowledgeRoutes(app, db);
  registerProjectRoutes(app, db);
  registerContentRoutes(app, db);
  registerAiRoutes(app, db, runtime);

  return app;
}
