import cors from "@fastify/cors";
import Fastify from "fastify";
import { builtInModules } from "@workbench/modules";
import type { ModuleManifest } from "@workbench/core";
import { createDatabase, type AppDatabase } from "./db/client";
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
  webOrigin?: string;
}

export async function createApp(options: CreateAppOptions) {
  const app = Fastify({ logger: false });
  const db = createDatabase(options.databaseUrl);

  await app.register(cors, {
    origin: options.webOrigin ?? "http://localhost:5173"
  });

  app.decorate("db", db);
  app.decorate("modules", builtInModules);

  registerAppRoutes(app, builtInModules);
  registerKnowledgeRoutes(app, db);
  registerProjectRoutes(app, db);
  registerContentRoutes(app, db);

  return app;
}
