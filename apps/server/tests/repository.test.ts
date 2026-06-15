import Database from "better-sqlite3";
import { beforeEach, describe, expect, it } from "vitest";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { createContentRepository } from "../src/repositories/content-repository";
import { createKnowledgeRepository } from "../src/repositories/knowledge-repository";
import { createProjectRepository } from "../src/repositories/project-repository";
import { createAiRunRepository } from "../src/repositories/ai-run-repository";
import {
  createDatabase,
  createDatabaseHandle,
  createSchema,
  type AppDatabase
} from "../src/db/client";
import * as schema from "../src/db/schema";

function createTestDb() {
  const sqlite = new Database(":memory:");
  const db = drizzle(sqlite, { schema });
  createSchema(sqlite);
  return db;
}

describe("repositories", () => {
  let db: AppDatabase;

  beforeEach(() => {
    db = createTestDb();
  });

  it("creates a knowledge item", () => {
    const repo = createKnowledgeRepository(db);
    const item = repo.create({
      title: "AI workbench idea",
      body: "Build a personal platform for AI apps.",
      sourceUrl: "https://example.com",
      sourceType: "url",
      tags: ["platform", "ai"]
    });

    expect(item.id).toBeTruthy();
    expect(item.tags).toEqual(["platform", "ai"]);
    expect(repo.list()).toEqual([expect.objectContaining({ tags: ["platform", "ai"] })]);
  });

  it("creates a project with tasks", () => {
    const repo = createProjectRepository(db);
    const project = repo.createProject({
      name: "Launch MVP",
      goal: "Ship the first workbench loop",
      status: "active",
      priority: "high"
    });
    const task = repo.createTask({
      projectId: project.id,
      title: "Create database schema",
      description: "Add tables and repositories",
      status: "todo",
      priority: "high"
    });

    expect(task.projectId).toBe(project.id);
    expect(repo.listTasks(project.id)).toHaveLength(1);
  });

  it("creates a content draft", () => {
    const repo = createContentRepository(db);
    const draft = repo.create({
      title: "Workbench intro",
      contentType: "article",
      body: "Draft body",
      status: "draft"
    });

    expect(draft.contentType).toBe("article");
    expect(repo.list()).toHaveLength(1);
  });

  it("logs an AI run", () => {
    const repo = createAiRunRepository(db);
    const run = repo.create({
      input: "Summarize this",
      context: { knowledgeId: "knowledge-1", style: "brief" },
      actionId: "knowledge.summarize",
      promptVersion: "v1",
      model: "mock",
      output: "Summary",
      status: "success",
      latencyMs: 12
    });

    expect(run.status).toBe("success");
    expect(run.context).toEqual({ knowledgeId: "knowledge-1", style: "brief" });
    expect(repo.list()).toEqual([
      expect.objectContaining({ context: { knowledgeId: "knowledge-1", style: "brief" } })
    ]);
  });

  it("creates an in-memory database through the database client", () => {
    const memoryDb = createDatabase("file::memory:");
    const repo = createKnowledgeRepository(memoryDb);

    repo.create({
      title: "Memory DB",
      body: "Created through createDatabase",
      sourceType: "note",
      tags: ["sqlite"]
    });

    expect(repo.list()).toEqual([expect.objectContaining({ tags: ["sqlite"] })]);
  });

  it("creates a closeable in-memory database handle", () => {
    const handle = createDatabaseHandle("file::memory:");
    const repo = createKnowledgeRepository(handle.db);

    repo.create({
      title: "Handle DB",
      body: "Created through createDatabaseHandle",
      sourceType: "note",
      tags: ["sqlite"]
    });
    handle.close();

    expect(() => repo.list()).toThrow(/closed|not open/i);
  });
});
