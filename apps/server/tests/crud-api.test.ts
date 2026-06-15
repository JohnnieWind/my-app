import { describe, expect, it } from "vitest";
import { createApp } from "../src/app";

describe("CRUD APIs", () => {
  it("creates and lists knowledge items", async () => {
    const app = await createApp({ databaseUrl: "file::memory:", aiProvider: "mock" });
    const create = await app.inject({
      method: "POST",
      url: "/api/knowledge",
      payload: {
        title: "Source",
        body: "Useful material",
        sourceType: "note",
        tags: ["ai"]
      }
    });

    expect(create.statusCode).toBe(201);
    const list = await app.inject({ method: "GET", url: "/api/knowledge" });
    expect(list.json().items).toHaveLength(1);
  });

  it("creates a project and task", async () => {
    const app = await createApp({ databaseUrl: "file::memory:", aiProvider: "mock" });
    const project = await app.inject({
      method: "POST",
      url: "/api/projects",
      payload: { name: "MVP", goal: "Ship loop", status: "active", priority: "high" }
    });
    const projectId = project.json().project.id;

    const task = await app.inject({
      method: "POST",
      url: `/api/projects/${projectId}/tasks`,
      payload: { title: "Plan", description: "Create plan", status: "todo", priority: "high" }
    });

    expect(task.statusCode).toBe(201);
    expect(task.json().task.projectId).toBe(projectId);
  });

  it("creates and lists content drafts", async () => {
    const app = await createApp({ databaseUrl: "file::memory:", aiProvider: "mock" });
    const create = await app.inject({
      method: "POST",
      url: "/api/content",
      payload: { title: "Draft", contentType: "article", body: "Hello", status: "draft" }
    });

    expect(create.statusCode).toBe(201);
    const list = await app.inject({ method: "GET", url: "/api/content" });
    expect(list.json().drafts).toHaveLength(1);
  });
});
