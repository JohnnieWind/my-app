import type { FastifyInstance } from "fastify";
import type { ModuleManifest } from "@workbench/core";

export function registerAppRoutes(app: FastifyInstance, modules: readonly ModuleManifest[]) {
  app.get("/api/apps", async () => ({ modules }));
}
