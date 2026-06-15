import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const modules = sqliteTable("modules", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  enabled: integer("enabled", { mode: "boolean" }).notNull(),
  manifestJson: text("manifest_json").notNull(),
  createdAt: integer("created_at").notNull(),
  updatedAt: integer("updated_at").notNull()
});

export const knowledgeItems = sqliteTable("knowledge_items", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  body: text("body").notNull(),
  sourceUrl: text("source_url"),
  sourceType: text("source_type").notNull(),
  summary: text("summary"),
  tagsJson: text("tags_json").notNull(),
  createdAt: integer("created_at").notNull(),
  updatedAt: integer("updated_at").notNull()
});

export const projects = sqliteTable("projects", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  goal: text("goal").notNull(),
  status: text("status").notNull(),
  priority: text("priority").notNull(),
  createdAt: integer("created_at").notNull(),
  updatedAt: integer("updated_at").notNull()
});

export const tasks = sqliteTable("tasks", {
  id: text("id").primaryKey(),
  projectId: text("project_id").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  status: text("status").notNull(),
  priority: text("priority").notNull(),
  dueDate: integer("due_date"),
  createdAt: integer("created_at").notNull(),
  updatedAt: integer("updated_at").notNull()
});

export const contentDrafts = sqliteTable("content_drafts", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  contentType: text("content_type").notNull(),
  body: text("body").notNull(),
  status: text("status").notNull(),
  linkedKnowledgeId: text("linked_knowledge_id"),
  linkedProjectId: text("linked_project_id"),
  createdAt: integer("created_at").notNull(),
  updatedAt: integer("updated_at").notNull()
});

export const aiPrompts = sqliteTable("ai_prompts", {
  id: text("id").primaryKey(),
  actionId: text("action_id").notNull(),
  name: text("name").notNull(),
  body: text("body").notNull(),
  version: text("version").notNull(),
  createdAt: integer("created_at").notNull(),
  updatedAt: integer("updated_at").notNull()
});

export const aiRuns = sqliteTable("ai_runs", {
  id: text("id").primaryKey(),
  input: text("input").notNull(),
  contextJson: text("context_json"),
  actionId: text("action_id").notNull(),
  promptVersion: text("prompt_version").notNull(),
  model: text("model").notNull(),
  output: text("output").notNull(),
  status: text("status").notNull(),
  error: text("error"),
  latencyMs: integer("latency_ms").notNull(),
  createdAt: integer("created_at").notNull()
});

export const appSettings = sqliteTable("app_settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
  updatedAt: integer("updated_at").notNull()
});
