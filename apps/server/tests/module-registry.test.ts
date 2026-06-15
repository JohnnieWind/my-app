import { describe, expect, it } from "vitest";
import { createApp } from "../src/app";
import { createKnowledgeRepository } from "../src/repositories/knowledge-repository";

describe("module registry API", () => {
  it("returns built-in modules", async () => {
    const app = await createApp({ databaseUrl: "file::memory:", aiProvider: "mock" });
    try {
      const response = await app.inject({ method: "GET", url: "/api/apps" });

      expect(response.statusCode).toBe(200);
      expect(response.json().modules.map((module: { id: string }) => module.id)).toEqual([
        "knowledge",
        "projects",
        "content"
      ]);
    } finally {
      await app.close();
    }
  });

  it("closes the database when the app closes", async () => {
    const app = await createApp({ databaseUrl: "file::memory:", aiProvider: "mock" });
    const repo = createKnowledgeRepository(app.db);

    try {
      repo.create({
        title: "Lifecycle",
        body: "Close the database with the app",
        sourceType: "note",
        tags: []
      });
    } finally {
      await app.close();
    }

    expect(() => repo.list()).toThrow(/closed|not open/i);
  });
});
