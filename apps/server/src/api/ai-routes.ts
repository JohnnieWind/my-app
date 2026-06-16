import type { FastifyInstance } from "fastify";
import { aiCommandRequestSchema } from "@workbench/core";
import type { AgentRuntime } from "../ai/agent-runtime";
import { inferActionId } from "../ai/command-router";
import type { AppDatabase } from "../db/client";
import { createAiRunRepository } from "../repositories/ai-run-repository";

export function registerAiRoutes(app: FastifyInstance, db: AppDatabase, runtime: AgentRuntime) {
  app.post("/api/ai/command", async (request, reply) => {
    const parsed = aiCommandRequestSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: "Invalid AI command", details: parsed.error.flatten() });
    }

    const started = Date.now();
    const repo = createAiRunRepository(db);
    const attemptedActionId = inferActionId(parsed.data.input);

    try {
      const result = await runtime.runCommand(parsed.data);
      repo.create({
        input: parsed.data.input,
        context: parsed.data.context ?? null,
        actionId: result.actionId,
        promptVersion: "v1",
        model: runtime.modelLabel,
        output: result.preview,
        status: "success",
        latencyMs: Date.now() - started
      });
      return reply.send({ result });
    } catch (error) {
      repo.create({
        input: parsed.data.input,
        context: parsed.data.context ?? null,
        actionId: attemptedActionId,
        promptVersion: "v1",
        model: runtime.modelLabel,
        output: "",
        status: "failure",
        error: error instanceof Error ? error.message : "Unknown error",
        latencyMs: Date.now() - started
      });
      return reply.code(500).send({ error: "AI command failed" });
    }
  });
}
