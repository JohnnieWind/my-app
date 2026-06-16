import { describe, expect, it } from "vitest";
import { createApp } from "../src/app";
import type { AgentRuntime } from "../src/ai/agent-runtime";
import { createAiRunRepository } from "../src/repositories/ai-run-repository";

describe("AI command route", () => {
  it("rejects unsupported AI providers during app creation", async () => {
    await expect(
      createApp({
        databaseUrl: "file::memory:",
        aiProvider: "anthropic"
      })
    ).rejects.toThrow("Unsupported AI provider: anthropic");
  });

  it("requires an OpenAI API key during app creation", async () => {
    await expect(
      createApp({
        databaseUrl: "file::memory:",
        aiProvider: "openai"
      })
    ).rejects.toThrow("OPENAI_API_KEY is required for the OpenAI runtime");
  });

  it("routes summarize commands to knowledge.summarize", async () => {
    const app = await createApp({ databaseUrl: "file::memory:", aiProvider: "mock" });
    try {
      const response = await app.inject({
        method: "POST",
        url: "/api/ai/command",
        payload: { input: "Summarize this source" }
      });

      expect(response.statusCode).toBe(200);
      expect(response.json().result.actionId).toBe("knowledge.summarize");
      expect(response.json().result.persistable).toBe(true);

      const runs = createAiRunRepository(app.db).list();
      expect(runs).toHaveLength(1);
      expect(runs[0]).toMatchObject({
        status: "success",
        input: "Summarize this source",
        actionId: "knowledge.summarize",
        model: "mock",
        output: "Mock result for: Summarize this source"
      });
    } finally {
      await app.close();
    }
  });

  it("routes project planning commands to projects.breakdown", async () => {
    const app = await createApp({ databaseUrl: "file::memory:", aiProvider: "mock" });
    try {
      const response = await app.inject({
        method: "POST",
        url: "/api/ai/command",
        payload: { input: "Break this idea into project tasks" }
      });

      expect(response.statusCode).toBe(200);
      expect(response.json().result.actionId).toBe("projects.breakdown");
    } finally {
      await app.close();
    }
  });

  it("returns 400 for invalid command payloads", async () => {
    const app = await createApp({ databaseUrl: "file::memory:", aiProvider: "mock" });
    try {
      const response = await app.inject({
        method: "POST",
        url: "/api/ai/command",
        payload: { input: "" }
      });

      expect(response.statusCode).toBe(400);
    } finally {
      await app.close();
    }
  });

  it("logs runtime failures with the attempted action id and error", async () => {
    const failingRuntime: AgentRuntime = {
      modelLabel: "mock",
      async runCommand() {
        throw new Error("runtime unavailable");
      }
    };
    const app = await createApp({
      databaseUrl: "file::memory:",
      aiProvider: "mock",
      agentRuntime: failingRuntime
    });
    try {
      const response = await app.inject({
        method: "POST",
        url: "/api/ai/command",
        payload: { input: "Break this idea into project tasks" }
      });

      expect(response.statusCode).toBe(500);
      const runs = createAiRunRepository(app.db).list();
      expect(runs).toHaveLength(1);
      expect(runs[0]).toMatchObject({
        status: "failure",
        input: "Break this idea into project tasks",
        actionId: "projects.breakdown",
        model: "mock",
        output: "",
        error: "runtime unavailable"
      });
    } finally {
      await app.close();
    }
  });
});
