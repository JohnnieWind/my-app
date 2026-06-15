import { describe, expect, it } from "vitest";
import { createApp } from "../src/app";

describe("AI command route", () => {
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

  it("logs failed validation errors as 400 responses", async () => {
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
});
