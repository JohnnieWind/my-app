# AI Workbench Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the MVP personal AI workbench from the approved design spec: a React/Vite/Tailwind web app, a Fastify/SQLite backend, manifest-registered modules, and an AI command center backed by a mockable Vercel AI SDK runtime.

**Architecture:** Use a pnpm workspace with separate `apps/web`, `apps/server`, `packages/core`, and `packages/modules` boundaries. The server owns persistence, module registration, AI routing, and secrets; the web app owns the workbench shell, pages, Zustand UI state, and TanStack Query data state. AI features run through an internal `AgentRuntime` interface so tests can use a deterministic fake while production can use the Vercel AI SDK adapter.

**Tech Stack:** React, Vite, Tailwind CSS 4, TypeScript, React Router, Zustand, TanStack Query, Lucide React, Fastify, SQLite, Drizzle ORM, Zod, Vercel AI SDK, Vitest, Testing Library, Playwright.

---

## File Structure

Create this structure:

```text
apps/
  server/
    src/
      ai/
        agent-runtime.ts
        command-router.ts
        mock-agent-runtime.ts
        vercel-agent-runtime.ts
      api/
        ai-routes.ts
        app-routes.ts
        content-routes.ts
        knowledge-routes.ts
        project-routes.ts
      db/
        client.ts
        schema.ts
      repositories/
        ai-run-repository.ts
        content-repository.ts
        knowledge-repository.ts
        project-repository.ts
      app.ts
      env.ts
      index.ts
    tests/
      ai-command.test.ts
      crud-api.test.ts
      module-registry.test.ts
    drizzle.config.ts
    package.json
    tsconfig.json
  web/
    src/
      api/
        client.ts
        hooks.ts
      app/
        App.tsx
        main.tsx
        router.tsx
      components/
        AICommandCenter.tsx
        DataEmptyState.tsx
        PreviewPanel.tsx
      modules/
        apps/AppsPage.tsx
        content/ContentPage.tsx
        dashboard/DashboardPage.tsx
        knowledge/KnowledgePage.tsx
        projects/ProjectsPage.tsx
        settings/SettingsPage.tsx
      shell/
        AppShell.tsx
        Sidebar.tsx
        Topbar.tsx
      stores/
        workbench-store.ts
      styles.css
    tests/
      app-shell.test.tsx
      command-center.test.tsx
      module-pages.test.tsx
    index.html
    package.json
    tsconfig.json
    vite.config.ts
  e2e/
    workbench-flow.spec.ts
packages/
  core/
    src/
      actions.ts
      context.ts
      index.ts
      manifest.ts
    tests/
      manifest.test.ts
    package.json
    tsconfig.json
  modules/
    src/
      content.ts
      index.ts
      knowledge.ts
      projects.ts
    tests/
      built-in-modules.test.ts
    package.json
    tsconfig.json
docs/
  superpowers/
    plans/
      2026-06-15-ai-workbench-implementation.md
```

Each area has one responsibility:

- `packages/core`: shared schemas, action contracts, context references, and manifest validation.
- `packages/modules`: built-in module manifests only.
- `apps/server`: APIs, persistence, module registry, AI runtime, and action execution.
- `apps/web`: workbench UI, routing, state, and data fetching.
- `e2e`: browser smoke test for the MVP loop.

---

### Task 1: Workspace Scaffold And Tooling

**Files:**
- Create: `package.json`
- Create: `pnpm-workspace.yaml`
- Create: `tsconfig.base.json`
- Create: `.env.example`
- Create: `apps/server/package.json`
- Create: `apps/server/tsconfig.json`
- Create: `apps/web/package.json`
- Create: `apps/web/tsconfig.json`
- Create: `packages/core/package.json`
- Create: `packages/core/tsconfig.json`
- Create: `packages/modules/package.json`
- Create: `packages/modules/tsconfig.json`

- [ ] **Step 1: Create root workspace files**

Create `package.json`:

```json
{
  "name": "personal-ai-workbench",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "pnpm --parallel --filter @workbench/server --filter @workbench/web dev",
    "build": "pnpm -r build",
    "test": "pnpm -r test",
    "test:e2e": "playwright test",
    "lint": "pnpm -r lint",
    "typecheck": "pnpm -r typecheck"
  },
  "devDependencies": {
    "@playwright/test": "^1.61.0",
    "typescript": "^6.0.3",
    "vitest": "^4.1.9"
  }
}
```

Create `pnpm-workspace.yaml`:

```yaml
packages:
  - "apps/*"
  - "packages/*"
```

Create `tsconfig.base.json`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "useDefineForClassFields": true,
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "strict": true,
    "esModuleInterop": true,
    "forceConsistentCasingInFileNames": true,
    "skipLibCheck": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "baseUrl": ".",
    "paths": {
      "@workbench/core": ["packages/core/src/index.ts"],
      "@workbench/modules": ["packages/modules/src/index.ts"]
    }
  }
}
```

Create `.env.example`:

```bash
DATABASE_URL=file:./data/workbench.db
AI_PROVIDER=mock
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4.1-mini
SERVER_PORT=8787
WEB_ORIGIN=http://localhost:5173
```

- [ ] **Step 2: Create package manifests**

Create `packages/core/package.json`:

```json
{
  "name": "@workbench/core",
  "version": "0.0.0",
  "private": true,
  "type": "module",
  "main": "./src/index.ts",
  "scripts": {
    "build": "tsc -p tsconfig.json --noEmit",
    "lint": "tsc -p tsconfig.json --noEmit",
    "test": "vitest run",
    "typecheck": "tsc -p tsconfig.json --noEmit"
  },
  "dependencies": {
    "zod": "^4.4.3"
  },
  "devDependencies": {
    "typescript": "^6.0.3",
    "vitest": "^4.1.9"
  }
}
```

Create `packages/modules/package.json`:

```json
{
  "name": "@workbench/modules",
  "version": "0.0.0",
  "private": true,
  "type": "module",
  "main": "./src/index.ts",
  "scripts": {
    "build": "tsc -p tsconfig.json --noEmit",
    "lint": "tsc -p tsconfig.json --noEmit",
    "test": "vitest run",
    "typecheck": "tsc -p tsconfig.json --noEmit"
  },
  "dependencies": {
    "@workbench/core": "workspace:*"
  },
  "devDependencies": {
    "typescript": "^6.0.3",
    "vitest": "^4.1.9"
  }
}
```

Create `apps/server/package.json`:

```json
{
  "name": "@workbench/server",
  "version": "0.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "tsx watch src/index.ts",
    "build": "tsc -p tsconfig.json --noEmit",
    "lint": "tsc -p tsconfig.json --noEmit",
    "test": "vitest run",
    "typecheck": "tsc -p tsconfig.json --noEmit",
    "db:generate": "drizzle-kit generate",
    "db:migrate": "drizzle-kit migrate"
  },
  "dependencies": {
    "@ai-sdk/openai": "^3.0.71",
    "@fastify/cors": "^11.2.0",
    "@workbench/core": "workspace:*",
    "@workbench/modules": "workspace:*",
    "ai": "^6.0.205",
    "better-sqlite3": "^12.10.1",
    "drizzle-orm": "^0.45.2",
    "fastify": "^5.8.5",
    "zod": "^4.4.3"
  },
  "devDependencies": {
    "@types/better-sqlite3": "^7.6.13",
    "drizzle-kit": "^0.31.10",
    "tsx": "^4.22.4",
    "typescript": "^6.0.3",
    "vitest": "^4.1.9"
  }
}
```

Create `apps/web/package.json`:

```json
{
  "name": "@workbench/web",
  "version": "0.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite --host 0.0.0.0",
    "build": "tsc -p tsconfig.json --noEmit && vite build",
    "lint": "tsc -p tsconfig.json --noEmit",
    "test": "vitest run",
    "typecheck": "tsc -p tsconfig.json --noEmit"
  },
  "dependencies": {
    "@tanstack/react-query": "^5.101.0",
    "@workbench/core": "workspace:*",
    "@workbench/modules": "workspace:*",
    "lucide-react": "^1.18.0",
    "react": "^19.2.7",
    "react-dom": "^19.2.7",
    "react-router-dom": "^7.17.0",
    "tailwindcss": "^4.3.1",
    "@tailwindcss/vite": "^4.3.1",
    "vite": "^8.0.16",
    "zustand": "^5.0.14"
  },
  "devDependencies": {
    "@testing-library/jest-dom": "^6.9.1",
    "@testing-library/react": "^16.3.2",
    "@testing-library/user-event": "^14.6.1",
    "@types/react": "^19.2.0",
    "@types/react-dom": "^19.2.0",
    "@vitejs/plugin-react": "^6.0.2",
    "jsdom": "^29.1.1",
    "typescript": "^6.0.3",
    "vitest": "^4.1.9"
  }
}
```

- [ ] **Step 3: Create package TypeScript configs**

For each package, create a `tsconfig.json` that extends the root config.

Use this for `packages/core/tsconfig.json` and `packages/modules/tsconfig.json`:

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "noEmit": true
  },
  "include": ["src", "tests"]
}
```

Use this for `apps/server/tsconfig.json` and `apps/web/tsconfig.json`:

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "noEmit": true
  },
  "include": ["src", "tests", "vite.config.ts", "drizzle.config.ts"]
}
```

- [ ] **Step 4: Install dependencies**

Run:

```bash
pnpm install
```

Expected: dependencies install and `pnpm-lock.yaml` is created.

- [ ] **Step 5: Verify workspace packages resolve**

Run:

```bash
pnpm -r list --depth -1
```

Expected: the command prints `@workbench/core`, `@workbench/modules`, `@workbench/server`, and `@workbench/web` without dependency resolution errors.

- [ ] **Step 6: Commit**

```bash
git add package.json pnpm-workspace.yaml tsconfig.base.json .env.example apps packages pnpm-lock.yaml
git commit -m "chore: scaffold pnpm workspace"
```

---

### Task 2: Core Contracts And Validation

**Files:**
- Create: `packages/core/src/manifest.ts`
- Create: `packages/core/src/actions.ts`
- Create: `packages/core/src/context.ts`
- Create: `packages/core/src/index.ts`
- Create: `packages/core/tests/manifest.test.ts`

- [ ] **Step 1: Write failing manifest tests**

Create `packages/core/tests/manifest.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { moduleManifestSchema } from "../src/manifest";

describe("moduleManifestSchema", () => {
  it("accepts a valid module manifest", () => {
    const manifest = moduleManifestSchema.parse({
      id: "knowledge",
      name: "Knowledge",
      description: "Capture and summarize sources",
      icon: "BookOpen",
      route: "/knowledge",
      category: "core",
      enabledByDefault: true,
      navigation: { label: "Knowledge", order: 10 },
      permissions: ["storage:read", "storage:write", "ai:invoke"],
      dataResources: ["knowledge_items"],
      aiActions: [
        {
          id: "knowledge.summarize",
          label: "Summarize source",
          description: "Create a concise source summary",
          inputSchemaName: "knowledgeSummarizeInput"
        }
      ]
    });

    expect(manifest.id).toBe("knowledge");
    expect(manifest.aiActions[0].id).toBe("knowledge.summarize");
  });

  it("rejects module ids with spaces", () => {
    const result = moduleManifestSchema.safeParse({
      id: "bad module",
      name: "Bad",
      description: "Invalid",
      icon: "Box",
      route: "/bad",
      category: "core",
      enabledByDefault: true,
      navigation: { label: "Bad", order: 1 },
      permissions: [],
      dataResources: [],
      aiActions: []
    });

    expect(result.success).toBe(false);
  });
});
```

- [ ] **Step 2: Run the failing test**

Run:

```bash
pnpm --filter @workbench/core test
```

Expected: FAIL because `../src/manifest` does not exist.

- [ ] **Step 3: Implement core schemas**

Create `packages/core/src/manifest.ts`:

```ts
import { z } from "zod";

export const moduleIdSchema = z.string().regex(/^[a-z][a-z0-9-]*$/);
export const actionIdSchema = z.string().regex(/^[a-z][a-z0-9-]*\.[a-z][a-zA-Z0-9]*$/);

export const moduleAiActionSchema = z.object({
  id: actionIdSchema,
  label: z.string().min(1),
  description: z.string().min(1),
  inputSchemaName: z.string().min(1)
});

export const moduleManifestSchema = z.object({
  id: moduleIdSchema,
  name: z.string().min(1),
  description: z.string().min(1),
  icon: z.string().min(1),
  route: z.string().startsWith("/"),
  category: z.enum(["core", "automation", "analysis", "creative", "custom"]),
  enabledByDefault: z.boolean(),
  navigation: z.object({
    label: z.string().min(1),
    order: z.number().int().nonnegative()
  }),
  permissions: z.array(z.string()),
  dataResources: z.array(z.string()),
  aiActions: z.array(moduleAiActionSchema)
});

export type ModuleManifest = z.infer<typeof moduleManifestSchema>;
export type ModuleAiAction = z.infer<typeof moduleAiActionSchema>;
```

Create `packages/core/src/context.ts`:

```ts
import { z } from "zod";

export const contextObjectSchema = z.object({
  type: z.enum(["knowledge", "project", "task", "contentDraft"]),
  id: z.string().min(1),
  title: z.string().optional()
});

export type ContextObject = z.infer<typeof contextObjectSchema>;
```

Create `packages/core/src/actions.ts`:

```ts
import { z } from "zod";
import { contextObjectSchema } from "./context";
import { actionIdSchema } from "./manifest";

export const aiCommandRequestSchema = z.object({
  input: z.string().min(1),
  context: contextObjectSchema.optional()
});

export const aiCommandResultSchema = z.object({
  actionId: actionIdSchema,
  title: z.string().min(1),
  preview: z.string().min(1),
  persistable: z.boolean(),
  targetType: z.enum(["knowledge", "project", "task", "contentDraft", "none"]),
  metadata: z.record(z.unknown()).default({})
});

export type AICommandRequest = z.infer<typeof aiCommandRequestSchema>;
export type AICommandResult = z.infer<typeof aiCommandResultSchema>;
```

Create `packages/core/src/index.ts`:

```ts
export * from "./actions";
export * from "./context";
export * from "./manifest";
```

- [ ] **Step 4: Run core tests**

Run:

```bash
pnpm --filter @workbench/core test
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/core
git commit -m "feat: add core workbench contracts"
```

---

### Task 3: Built-In Module Manifests

**Files:**
- Create: `packages/modules/src/knowledge.ts`
- Create: `packages/modules/src/projects.ts`
- Create: `packages/modules/src/content.ts`
- Create: `packages/modules/src/index.ts`
- Create: `packages/modules/tests/built-in-modules.test.ts`

- [ ] **Step 1: Write failing built-in module tests**

Create `packages/modules/tests/built-in-modules.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { moduleManifestSchema } from "@workbench/core";
import { builtInModules } from "../src";

describe("builtInModules", () => {
  it("exports the three MVP modules in navigation order", () => {
    expect(builtInModules.map((module) => module.id)).toEqual([
      "knowledge",
      "projects",
      "content"
    ]);
  });

  it("contains valid manifests with AI actions", () => {
    for (const manifest of builtInModules) {
      expect(() => moduleManifestSchema.parse(manifest)).not.toThrow();
      expect(manifest.enabledByDefault).toBe(true);
      expect(manifest.aiActions.length).toBeGreaterThan(0);
    }
  });
});
```

- [ ] **Step 2: Run failing tests**

Run:

```bash
pnpm --filter @workbench/modules test
```

Expected: FAIL because module files do not exist.

- [ ] **Step 3: Implement manifests**

Create `packages/modules/src/knowledge.ts`:

```ts
import type { ModuleManifest } from "@workbench/core";

export const knowledgeManifest: ModuleManifest = {
  id: "knowledge",
  name: "Knowledge",
  description: "Capture sources, notes, summaries, tags, and AI Q&A.",
  icon: "BookOpen",
  route: "/knowledge",
  category: "core",
  enabledByDefault: true,
  navigation: { label: "Knowledge", order: 10 },
  permissions: ["storage:read", "storage:write", "ai:invoke"],
  dataResources: ["knowledge_items"],
  aiActions: [
    {
      id: "knowledge.summarize",
      label: "Summarize source",
      description: "Create a concise summary for a selected knowledge item.",
      inputSchemaName: "knowledgeSummarizeInput"
    }
  ]
};
```

Create `packages/modules/src/projects.ts`:

```ts
import type { ModuleManifest } from "@workbench/core";

export const projectsManifest: ModuleManifest = {
  id: "projects",
  name: "Projects",
  description: "Turn ideas into projects, plans, and task lists.",
  icon: "ListChecks",
  route: "/projects",
  category: "core",
  enabledByDefault: true,
  navigation: { label: "Projects", order: 20 },
  permissions: ["storage:read", "storage:write", "ai:invoke"],
  dataResources: ["projects", "tasks"],
  aiActions: [
    {
      id: "projects.breakdown",
      label: "Break down project",
      description: "Convert a goal or idea into a project plan and task list.",
      inputSchemaName: "projectBreakdownInput"
    }
  ]
};
```

Create `packages/modules/src/content.ts`:

```ts
import type { ModuleManifest } from "@workbench/core";

export const contentManifest: ModuleManifest = {
  id: "content",
  name: "Content",
  description: "Generate and edit drafts from knowledge and projects.",
  icon: "FileText",
  route: "/content",
  category: "creative",
  enabledByDefault: true,
  navigation: { label: "Content", order: 30 },
  permissions: ["storage:read", "storage:write", "ai:invoke"],
  dataResources: ["content_drafts"],
  aiActions: [
    {
      id: "content.generateDraft",
      label: "Generate draft",
      description: "Create a previewable content draft from user input and context.",
      inputSchemaName: "contentDraftInput"
    }
  ]
};
```

Create `packages/modules/src/index.ts`:

```ts
import { contentManifest } from "./content";
import { knowledgeManifest } from "./knowledge";
import { projectsManifest } from "./projects";

export { contentManifest, knowledgeManifest, projectsManifest };

export const builtInModules = [
  knowledgeManifest,
  projectsManifest,
  contentManifest
] as const;
```

- [ ] **Step 4: Run module tests**

Run:

```bash
pnpm --filter @workbench/modules test
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/modules
git commit -m "feat: register built-in module manifests"
```

---

### Task 4: Server Database Schema And Repositories

**Files:**
- Create: `apps/server/drizzle.config.ts`
- Create: `apps/server/src/env.ts`
- Create: `apps/server/src/db/schema.ts`
- Create: `apps/server/src/db/client.ts`
- Create: `apps/server/src/repositories/knowledge-repository.ts`
- Create: `apps/server/src/repositories/project-repository.ts`
- Create: `apps/server/src/repositories/content-repository.ts`
- Create: `apps/server/src/repositories/ai-run-repository.ts`
- Create: `apps/server/tests/repository.test.ts`

- [ ] **Step 1: Write failing repository tests**

Create `apps/server/tests/repository.test.ts`:

```ts
import Database from "better-sqlite3";
import { beforeEach, describe, expect, it } from "vitest";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { createContentRepository } from "../src/repositories/content-repository";
import { createKnowledgeRepository } from "../src/repositories/knowledge-repository";
import { createProjectRepository } from "../src/repositories/project-repository";
import { createAiRunRepository } from "../src/repositories/ai-run-repository";
import { createSchema } from "../src/db/client";
import * as schema from "../src/db/schema";

function createTestDb() {
  const sqlite = new Database(":memory:");
  const db = drizzle(sqlite, { schema });
  createSchema(sqlite);
  return db;
}

describe("repositories", () => {
  let db: ReturnType<typeof createTestDb>;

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
    expect(repo.list()).toHaveLength(1);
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
      actionId: "knowledge.summarize",
      promptVersion: "v1",
      model: "mock",
      output: "Summary",
      status: "success",
      latencyMs: 12
    });

    expect(run.status).toBe("success");
    expect(repo.list()).toHaveLength(1);
  });
});
```

- [ ] **Step 2: Run failing repository tests**

Run:

```bash
pnpm --filter @workbench/server test -- repository.test.ts
```

Expected: FAIL because database files do not exist.

- [ ] **Step 3: Implement schema and database client**

Create `apps/server/src/env.ts`:

```ts
import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().default("file:./data/workbench.db"),
  AI_PROVIDER: z.string().default("mock"),
  OPENAI_API_KEY: z.string().optional(),
  OPENAI_MODEL: z.string().default("gpt-4.1-mini"),
  SERVER_PORT: z.coerce.number().default(8787),
  WEB_ORIGIN: z.string().default("http://localhost:5173")
});

export const env = envSchema.parse(process.env);
```

Create `apps/server/src/db/schema.ts`:

```ts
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
```

Create `apps/server/src/db/client.ts`:

```ts
import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "./schema";

export function createSchema(sqlite: Database.Database) {
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS modules (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      enabled INTEGER NOT NULL,
      manifest_json TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS knowledge_items (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      source_url TEXT,
      source_type TEXT NOT NULL,
      summary TEXT,
      tags_json TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      goal TEXT NOT NULL,
      status TEXT NOT NULL,
      priority TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS tasks (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      status TEXT NOT NULL,
      priority TEXT NOT NULL,
      due_date INTEGER,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS content_drafts (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      content_type TEXT NOT NULL,
      body TEXT NOT NULL,
      status TEXT NOT NULL,
      linked_knowledge_id TEXT,
      linked_project_id TEXT,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS ai_prompts (
      id TEXT PRIMARY KEY,
      action_id TEXT NOT NULL,
      name TEXT NOT NULL,
      body TEXT NOT NULL,
      version TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS ai_runs (
      id TEXT PRIMARY KEY,
      input TEXT NOT NULL,
      context_json TEXT,
      action_id TEXT NOT NULL,
      prompt_version TEXT NOT NULL,
      model TEXT NOT NULL,
      output TEXT NOT NULL,
      status TEXT NOT NULL,
      error TEXT,
      latency_ms INTEGER NOT NULL,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS app_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at INTEGER NOT NULL
    );
  `);
}

export function createDatabase(databaseUrl: string) {
  if (databaseUrl === "file::memory:") {
    const sqlite = new Database(":memory:");
    createSchema(sqlite);
    return drizzle(sqlite, { schema });
  }

  const filePath = databaseUrl.replace(/^file:/, "");
  const resolved = path.resolve(process.cwd(), filePath);
  fs.mkdirSync(path.dirname(resolved), { recursive: true });
  const sqlite = new Database(resolved);
  createSchema(sqlite);
  return drizzle(sqlite, { schema });
}
```

- [ ] **Step 4: Implement repositories**

Create `apps/server/src/repositories/knowledge-repository.ts`:

```ts
import { eq } from "drizzle-orm";
import { knowledgeItems } from "../db/schema";

type Db = any;

export interface CreateKnowledgeInput {
  title: string;
  body: string;
  sourceUrl?: string | null;
  sourceType: string;
  tags: string[];
}

export function createKnowledgeRepository(db: Db) {
  return {
    list() {
      return db.select().from(knowledgeItems).all();
    },
    get(id: string) {
      return db.select().from(knowledgeItems).where(eq(knowledgeItems.id, id)).get();
    },
    create(input: CreateKnowledgeInput) {
      const now = Date.now();
      const row = {
        id: crypto.randomUUID(),
        title: input.title,
        body: input.body,
        sourceUrl: input.sourceUrl ?? null,
        sourceType: input.sourceType,
        summary: null,
        tagsJson: JSON.stringify(input.tags),
        createdAt: now,
        updatedAt: now
      };
      db.insert(knowledgeItems).values(row).run();
      return row;
    },
    updateSummary(id: string, summary: string) {
      db.update(knowledgeItems)
        .set({ summary, updatedAt: Date.now() })
        .where(eq(knowledgeItems.id, id))
        .run();
      return this.get(id);
    }
  };
}
```

Create `apps/server/src/repositories/project-repository.ts`:

```ts
import { eq } from "drizzle-orm";
import { projects, tasks } from "../db/schema";

type Db = any;

export interface CreateProjectInput {
  name: string;
  goal: string;
  status: string;
  priority: string;
}

export interface CreateTaskInput {
  projectId: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  dueDate?: number | null;
}

export function createProjectRepository(db: Db) {
  return {
    listProjects() {
      return db.select().from(projects).all();
    },
    getProject(id: string) {
      return db.select().from(projects).where(eq(projects.id, id)).get();
    },
    createProject(input: CreateProjectInput) {
      const now = Date.now();
      const row = {
        id: crypto.randomUUID(),
        name: input.name,
        goal: input.goal,
        status: input.status,
        priority: input.priority,
        createdAt: now,
        updatedAt: now
      };
      db.insert(projects).values(row).run();
      return row;
    },
    listTasks(projectId: string) {
      return db.select().from(tasks).where(eq(tasks.projectId, projectId)).all();
    },
    createTask(input: CreateTaskInput) {
      const now = Date.now();
      const row = {
        id: crypto.randomUUID(),
        projectId: input.projectId,
        title: input.title,
        description: input.description,
        status: input.status,
        priority: input.priority,
        dueDate: input.dueDate ?? null,
        createdAt: now,
        updatedAt: now
      };
      db.insert(tasks).values(row).run();
      return row;
    }
  };
}
```

Create `apps/server/src/repositories/content-repository.ts`:

```ts
import { eq } from "drizzle-orm";
import { contentDrafts } from "../db/schema";

type Db = any;

export interface CreateContentDraftInput {
  title: string;
  contentType: string;
  body: string;
  status: string;
  linkedKnowledgeId?: string | null;
  linkedProjectId?: string | null;
}

export function createContentRepository(db: Db) {
  return {
    list() {
      return db.select().from(contentDrafts).all();
    },
    get(id: string) {
      return db.select().from(contentDrafts).where(eq(contentDrafts.id, id)).get();
    },
    create(input: CreateContentDraftInput) {
      const now = Date.now();
      const row = {
        id: crypto.randomUUID(),
        title: input.title,
        contentType: input.contentType,
        body: input.body,
        status: input.status,
        linkedKnowledgeId: input.linkedKnowledgeId ?? null,
        linkedProjectId: input.linkedProjectId ?? null,
        createdAt: now,
        updatedAt: now
      };
      db.insert(contentDrafts).values(row).run();
      return row;
    }
  };
}
```

Create `apps/server/src/repositories/ai-run-repository.ts`:

```ts
import { aiRuns } from "../db/schema";

type Db = any;

export interface CreateAiRunInput {
  input: string;
  context?: unknown;
  actionId: string;
  promptVersion: string;
  model: string;
  output: string;
  status: "success" | "failure";
  error?: string | null;
  latencyMs: number;
}

export function createAiRunRepository(db: Db) {
  return {
    list() {
      return db.select().from(aiRuns).all();
    },
    create(input: CreateAiRunInput) {
      const row = {
        id: crypto.randomUUID(),
        input: input.input,
        contextJson: input.context == null ? null : JSON.stringify(input.context),
        actionId: input.actionId,
        promptVersion: input.promptVersion,
        model: input.model,
        output: input.output,
        status: input.status,
        error: input.error ?? null,
        latencyMs: input.latencyMs,
        createdAt: Date.now()
      };
      db.insert(aiRuns).values(row).run();
      return row;
    }
  };
}
```

- [ ] **Step 5: Run repository tests**

Run:

```bash
pnpm --filter @workbench/server test -- repository.test.ts
```

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add apps/server
git commit -m "feat: add sqlite schema and repositories"
```

---

### Task 5: Server App, Module Registry, And CRUD APIs

**Files:**
- Create: `apps/server/src/app.ts`
- Create: `apps/server/src/index.ts`
- Create: `apps/server/src/api/app-routes.ts`
- Create: `apps/server/src/api/knowledge-routes.ts`
- Create: `apps/server/src/api/project-routes.ts`
- Create: `apps/server/src/api/content-routes.ts`
- Create: `apps/server/tests/module-registry.test.ts`
- Create: `apps/server/tests/crud-api.test.ts`

- [ ] **Step 1: Write failing API tests**

Create `apps/server/tests/module-registry.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app";

describe("module registry API", () => {
  it("returns built-in modules", async () => {
    const app = await createApp({ databaseUrl: "file::memory:", aiProvider: "mock" });
    const response = await app.inject({ method: "GET", url: "/api/apps" });

    expect(response.statusCode).toBe(200);
    expect(response.json().modules.map((module: { id: string }) => module.id)).toEqual([
      "knowledge",
      "projects",
      "content"
    ]);
  });
});
```

Create `apps/server/tests/crud-api.test.ts`:

```ts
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
```

- [ ] **Step 2: Run failing API tests**

Run:

```bash
pnpm --filter @workbench/server test -- module-registry.test.ts crud-api.test.ts
```

Expected: FAIL because `createApp` does not exist.

- [ ] **Step 3: Implement Fastify app and routes**

Create `apps/server/src/app.ts`:

```ts
import cors from "@fastify/cors";
import Fastify from "fastify";
import { builtInModules } from "@workbench/modules";
import { createDatabase } from "./db/client";
import { registerAppRoutes } from "./api/app-routes";
import { registerContentRoutes } from "./api/content-routes";
import { registerKnowledgeRoutes } from "./api/knowledge-routes";
import { registerProjectRoutes } from "./api/project-routes";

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
```

Create `apps/server/src/index.ts`:

```ts
import { createApp } from "./app";
import { env } from "./env";

const app = await createApp({
  databaseUrl: env.DATABASE_URL,
  aiProvider: env.AI_PROVIDER,
  webOrigin: env.WEB_ORIGIN
});

await app.listen({ port: env.SERVER_PORT, host: "0.0.0.0" });
```

Create `apps/server/src/api/app-routes.ts`:

```ts
import type { FastifyInstance } from "fastify";
import type { ModuleManifest } from "@workbench/core";

export function registerAppRoutes(app: FastifyInstance, modules: readonly ModuleManifest[]) {
  app.get("/api/apps", async () => ({ modules }));
}
```

Create `apps/server/src/api/knowledge-routes.ts`:

```ts
import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { createKnowledgeRepository } from "../repositories/knowledge-repository";

const createKnowledgeSchema = z.object({
  title: z.string().min(1),
  body: z.string().min(1),
  sourceUrl: z.string().url().optional(),
  sourceType: z.string().min(1).default("note"),
  tags: z.array(z.string()).default([])
});

export function registerKnowledgeRoutes(app: FastifyInstance, db: any) {
  const repo = createKnowledgeRepository(db);

  app.get("/api/knowledge", async () => ({ items: repo.list() }));

  app.post("/api/knowledge", async (request, reply) => {
    const parsed = createKnowledgeSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: "Invalid knowledge item", details: parsed.error.flatten() });
    }
    const item = repo.create(parsed.data);
    return reply.code(201).send({ item });
  });
}
```

Create `apps/server/src/api/project-routes.ts`:

```ts
import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { createProjectRepository } from "../repositories/project-repository";

const createProjectSchema = z.object({
  name: z.string().min(1),
  goal: z.string().min(1),
  status: z.string().min(1).default("active"),
  priority: z.string().min(1).default("medium")
});

const createTaskSchema = z.object({
  title: z.string().min(1),
  description: z.string().default(""),
  status: z.string().min(1).default("todo"),
  priority: z.string().min(1).default("medium"),
  dueDate: z.number().nullable().optional()
});

export function registerProjectRoutes(app: FastifyInstance, db: any) {
  const repo = createProjectRepository(db);

  app.get("/api/projects", async () => ({ projects: repo.listProjects() }));

  app.post("/api/projects", async (request, reply) => {
    const parsed = createProjectSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: "Invalid project", details: parsed.error.flatten() });
    }
    const project = repo.createProject(parsed.data);
    return reply.code(201).send({ project });
  });

  app.get("/api/projects/:projectId/tasks", async (request) => {
    const { projectId } = request.params as { projectId: string };
    return { tasks: repo.listTasks(projectId) };
  });

  app.post("/api/projects/:projectId/tasks", async (request, reply) => {
    const { projectId } = request.params as { projectId: string };
    const parsed = createTaskSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: "Invalid task", details: parsed.error.flatten() });
    }
    const task = repo.createTask({ ...parsed.data, projectId });
    return reply.code(201).send({ task });
  });
}
```

Create `apps/server/src/api/content-routes.ts`:

```ts
import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { createContentRepository } from "../repositories/content-repository";

const createContentSchema = z.object({
  title: z.string().min(1),
  contentType: z.string().min(1),
  body: z.string().default(""),
  status: z.string().min(1).default("draft"),
  linkedKnowledgeId: z.string().nullable().optional(),
  linkedProjectId: z.string().nullable().optional()
});

export function registerContentRoutes(app: FastifyInstance, db: any) {
  const repo = createContentRepository(db);

  app.get("/api/content", async () => ({ drafts: repo.list() }));

  app.post("/api/content", async (request, reply) => {
    const parsed = createContentSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: "Invalid content draft", details: parsed.error.flatten() });
    }
    const draft = repo.create(parsed.data);
    return reply.code(201).send({ draft });
  });
}
```

- [ ] **Step 4: Run API tests**

Run:

```bash
pnpm --filter @workbench/server test -- module-registry.test.ts crud-api.test.ts
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add apps/server
git commit -m "feat: expose module and CRUD APIs"
```

---

### Task 6: AI Command Routing And Runtime

**Files:**
- Create: `apps/server/src/ai/agent-runtime.ts`
- Create: `apps/server/src/ai/mock-agent-runtime.ts`
- Create: `apps/server/src/ai/vercel-agent-runtime.ts`
- Create: `apps/server/src/ai/command-router.ts`
- Create: `apps/server/src/api/ai-routes.ts`
- Modify: `apps/server/src/app.ts`
- Create: `apps/server/tests/ai-command.test.ts`

- [ ] **Step 1: Write failing AI command tests**

Create `apps/server/tests/ai-command.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app";

describe("AI command route", () => {
  it("routes summarize commands to knowledge.summarize", async () => {
    const app = await createApp({ databaseUrl: "file::memory:", aiProvider: "mock" });
    const response = await app.inject({
      method: "POST",
      url: "/api/ai/command",
      payload: { input: "Summarize this source" }
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().result.actionId).toBe("knowledge.summarize");
    expect(response.json().result.persistable).toBe(true);
  });

  it("routes project planning commands to projects.breakdown", async () => {
    const app = await createApp({ databaseUrl: "file::memory:", aiProvider: "mock" });
    const response = await app.inject({
      method: "POST",
      url: "/api/ai/command",
      payload: { input: "Break this idea into project tasks" }
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().result.actionId).toBe("projects.breakdown");
  });

  it("logs failed validation errors as 400 responses", async () => {
    const app = await createApp({ databaseUrl: "file::memory:", aiProvider: "mock" });
    const response = await app.inject({
      method: "POST",
      url: "/api/ai/command",
      payload: { input: "" }
    });

    expect(response.statusCode).toBe(400);
  });
});
```

- [ ] **Step 2: Run failing AI tests**

Run:

```bash
pnpm --filter @workbench/server test -- ai-command.test.ts
```

Expected: FAIL because `/api/ai/command` does not exist.

- [ ] **Step 3: Implement runtime interface and mock runtime**

Create `apps/server/src/ai/agent-runtime.ts`:

```ts
import type { AICommandRequest, AICommandResult } from "@workbench/core";

export interface AgentRuntime {
  runCommand(request: AICommandRequest): Promise<AICommandResult>;
}
```

Create `apps/server/src/ai/command-router.ts`:

```ts
export function inferActionId(input: string) {
  const normalized = input.toLowerCase();
  if (normalized.includes("summarize") || normalized.includes("summary")) {
    return "knowledge.summarize";
  }
  if (normalized.includes("task") || normalized.includes("project") || normalized.includes("break")) {
    return "projects.breakdown";
  }
  if (normalized.includes("draft") || normalized.includes("write") || normalized.includes("article")) {
    return "content.generateDraft";
  }
  return "knowledge.summarize";
}
```

Create `apps/server/src/ai/mock-agent-runtime.ts`:

```ts
import type { AICommandRequest, AICommandResult } from "@workbench/core";
import type { AgentRuntime } from "./agent-runtime";
import { inferActionId } from "./command-router";

export class MockAgentRuntime implements AgentRuntime {
  async runCommand(request: AICommandRequest): Promise<AICommandResult> {
    const actionId = inferActionId(request.input);
    const titleByAction: Record<string, string> = {
      "knowledge.summarize": "Knowledge summary",
      "projects.breakdown": "Project breakdown",
      "content.generateDraft": "Content draft"
    };

    return {
      actionId,
      title: titleByAction[actionId] ?? "AI result",
      preview: `Mock result for: ${request.input}`,
      persistable: true,
      targetType:
        actionId === "projects.breakdown"
          ? "project"
          : actionId === "content.generateDraft"
            ? "contentDraft"
            : "knowledge",
      metadata: { provider: "mock" }
    };
  }
}
```

- [ ] **Step 4: Implement Vercel runtime adapter**

Create `apps/server/src/ai/vercel-agent-runtime.ts`:

```ts
import { generateObject } from "ai";
import { openai } from "@ai-sdk/openai";
import { aiCommandResultSchema, type AICommandRequest, type AICommandResult } from "@workbench/core";
import type { AgentRuntime } from "./agent-runtime";

export class VercelAgentRuntime implements AgentRuntime {
  constructor(
    private readonly modelName: string,
    private readonly apiKey?: string
  ) {}

  async runCommand(request: AICommandRequest): Promise<AICommandResult> {
    if (!this.apiKey) {
      throw new Error("OPENAI_API_KEY is required for the OpenAI runtime");
    }

    const result = await generateObject({
      model: openai(this.modelName),
      schema: aiCommandResultSchema,
      prompt: [
        "You route a personal AI workbench command to one action.",
        "Allowed action ids: knowledge.summarize, projects.breakdown, content.generateDraft.",
        "Return a preview. Do not persist data.",
        `User command: ${request.input}`,
        `Context: ${JSON.stringify(request.context ?? null)}`
      ].join("\n")
    });

    return result.object;
  }
}
```

- [ ] **Step 5: Implement `/api/ai/command` route and logging**

Create `apps/server/src/api/ai-routes.ts`:

```ts
import type { FastifyInstance } from "fastify";
import { aiCommandRequestSchema } from "@workbench/core";
import type { AgentRuntime } from "../ai/agent-runtime";
import { createAiRunRepository } from "../repositories/ai-run-repository";

export function registerAiRoutes(app: FastifyInstance, db: any, runtime: AgentRuntime) {
  app.post("/api/ai/command", async (request, reply) => {
    const parsed = aiCommandRequestSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: "Invalid AI command", details: parsed.error.flatten() });
    }

    const started = Date.now();
    const repo = createAiRunRepository(db);

    try {
      const result = await runtime.runCommand(parsed.data);
      repo.create({
        input: parsed.data.input,
        context: parsed.data.context ?? null,
        actionId: result.actionId,
        promptVersion: "v1",
        model: result.metadata.provider === "mock" ? "mock" : "openai",
        output: result.preview,
        status: "success",
        latencyMs: Date.now() - started
      });
      return reply.send({ result });
    } catch (error) {
      repo.create({
        input: parsed.data.input,
        context: parsed.data.context ?? null,
        actionId: "knowledge.summarize",
        promptVersion: "v1",
        model: "unknown",
        output: "",
        status: "failure",
        error: error instanceof Error ? error.message : "Unknown error",
        latencyMs: Date.now() - started
      });
      return reply.code(500).send({ error: "AI command failed" });
    }
  });
}
```

Modify `apps/server/src/app.ts` to create `MockAgentRuntime` for `aiProvider === "mock"` and register AI routes.

- [ ] **Step 6: Run AI tests**

Run:

```bash
pnpm --filter @workbench/server test -- ai-command.test.ts
```

Expected: PASS.

- [ ] **Step 7: Run all server tests**

Run:

```bash
pnpm --filter @workbench/server test
```

Expected: PASS.

- [ ] **Step 8: Commit**

```bash
git add apps/server
git commit -m "feat: add AI command runtime and routing"
```

---

### Task 7: Web App Shell, Router, Tailwind, And Zustand Store

**Files:**
- Create: `apps/web/index.html`
- Create: `apps/web/vite.config.ts`
- Create: `apps/web/src/styles.css`
- Create: `apps/web/src/app/main.tsx`
- Create: `apps/web/src/app/App.tsx`
- Create: `apps/web/src/app/router.tsx`
- Create: `apps/web/src/stores/workbench-store.ts`
- Create: `apps/web/src/shell/AppShell.tsx`
- Create: `apps/web/src/shell/Sidebar.tsx`
- Create: `apps/web/src/shell/Topbar.tsx`
- Create: `apps/web/tests/app-shell.test.tsx`

- [ ] **Step 1: Write failing shell test**

Create `apps/web/tests/app-shell.test.tsx`:

```tsx
import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { AppShell } from "../src/shell/AppShell";

describe("AppShell", () => {
  it("renders navigation and command hint", () => {
    render(
      <MemoryRouter>
        <AppShell />
      </MemoryRouter>
    );

    expect(screen.getByText("Dashboard")).toBeInTheDocument();
    expect(screen.getByText("Knowledge")).toBeInTheDocument();
    expect(screen.getByText(/Cmd\/Ctrl \+ K/)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run failing web shell test**

Run:

```bash
pnpm --filter @workbench/web test -- app-shell.test.tsx
```

Expected: FAIL because shell files do not exist.

- [ ] **Step 3: Implement Vite and Tailwind entry files**

Create `apps/web/vite.config.ts`:

```ts
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      "/api": "http://localhost:8787"
    }
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: []
  }
});
```

Create `apps/web/index.html`:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>AI Workbench</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/app/main.tsx"></script>
  </body>
</html>
```

Create `apps/web/src/styles.css`:

```css
@import "tailwindcss";

:root {
  color: #17202a;
  background: #f6f7f9;
  font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
}

body {
  margin: 0;
}

button,
input,
textarea,
select {
  font: inherit;
}
```

- [ ] **Step 4: Implement Zustand workbench store**

Create `apps/web/src/stores/workbench-store.ts`:

```ts
import { create } from "zustand";
import type { ContextObject } from "@workbench/core";

interface WorkbenchState {
  sidebarCollapsed: boolean;
  commandOpen: boolean;
  currentContext?: ContextObject;
  toggleSidebar: () => void;
  openCommand: () => void;
  closeCommand: () => void;
  setCurrentContext: (context?: ContextObject) => void;
}

export const useWorkbenchStore = create<WorkbenchState>((set) => ({
  sidebarCollapsed: false,
  commandOpen: false,
  toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  openCommand: () => set({ commandOpen: true }),
  closeCommand: () => set({ commandOpen: false }),
  setCurrentContext: (currentContext) => set({ currentContext })
}));
```

- [ ] **Step 5: Implement shell**

Create `apps/web/src/shell/Sidebar.tsx`:

```tsx
import { BookOpen, FileText, Home, LayoutGrid, ListChecks, Settings } from "lucide-react";
import { NavLink } from "react-router-dom";

const navItems = [
  { to: "/", label: "Dashboard", icon: Home },
  { to: "/knowledge", label: "Knowledge", icon: BookOpen },
  { to: "/projects", label: "Projects", icon: ListChecks },
  { to: "/content", label: "Content", icon: FileText },
  { to: "/apps", label: "Apps", icon: LayoutGrid },
  { to: "/settings", label: "Settings", icon: Settings }
];

export function Sidebar() {
  return (
    <aside className="flex h-screen w-64 shrink-0 flex-col border-r border-slate-200 bg-white">
      <div className="border-b border-slate-200 px-5 py-4">
        <p className="text-sm font-semibold text-slate-950">AI Workbench</p>
        <p className="text-xs text-slate-500">Personal app platform</p>
      </div>
      <nav className="flex flex-1 flex-col gap-1 p-3">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                [
                  "flex items-center gap-3 rounded-md px-3 py-2 text-sm",
                  isActive ? "bg-slate-950 text-white" : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
                ].join(" ")
              }
            >
              <Icon size={16} />
              {item.label}
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}
```

Use this minimum `Topbar.tsx` content:

```tsx
import { Search } from "lucide-react";
import { useWorkbenchStore } from "../stores/workbench-store";

export function Topbar() {
  const openCommand = useWorkbenchStore((state) => state.openCommand);

  return (
    <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-5">
      <button
        className="flex min-w-[280px] items-center gap-3 rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-left text-sm text-slate-500"
        onClick={openCommand}
      >
        <Search size={16} />
        <span>Ask AI or run a command</span>
      </button>
      <span className="text-xs text-slate-500">Cmd/Ctrl + K</span>
    </header>
  );
}
```

Create `apps/web/src/shell/AppShell.tsx`:

```tsx
import { Outlet } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";

export function AppShell() {
  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <main className="flex-1 overflow-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
```

- [ ] **Step 6: Implement app router and main entry**

Create `apps/web/src/app/router.tsx`:

```tsx
import { createBrowserRouter } from "react-router-dom";
import { AppShell } from "../shell/AppShell";

function RoutePlaceholder({ title }: { title: string }) {
  return <h1 className="text-2xl font-semibold text-slate-950">{title}</h1>;
}

export const router = createBrowserRouter([
  {
    path: "/",
    element: <AppShell />,
    children: [
      { index: true, element: <RoutePlaceholder title="Dashboard" /> },
      { path: "knowledge", element: <RoutePlaceholder title="Knowledge" /> },
      { path: "projects", element: <RoutePlaceholder title="Projects" /> },
      { path: "content", element: <RoutePlaceholder title="Content" /> },
      { path: "apps", element: <RoutePlaceholder title="Apps" /> },
      { path: "settings", element: <RoutePlaceholder title="Settings" /> }
    ]
  }
]);
```

Task 9 replaces these route placeholders with real page components.

Create `apps/web/src/app/main.tsx`:

```tsx
import React from "react";
import ReactDOM from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import "../styles.css";
import { router } from "./router";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
);
```

- [ ] **Step 7: Run shell test**

Run:

```bash
pnpm --filter @workbench/web test -- app-shell.test.tsx
```

Expected: PASS.

- [ ] **Step 8: Commit**

```bash
git add apps/web
git commit -m "feat: add web shell and zustand store"
```

---

### Task 8: Web API Client And TanStack Query Hooks

**Files:**
- Create: `apps/web/src/api/client.ts`
- Create: `apps/web/src/api/hooks.ts`
- Modify: `apps/web/src/app/App.tsx`
- Create: `apps/web/tests/api-hooks.test.tsx`

- [ ] **Step 1: Write failing API client tests**

Create `apps/web/tests/api-hooks.test.tsx`:

```tsx
import { describe, expect, it } from "vitest";
import { apiClient } from "../src/api/client";

describe("apiClient", () => {
  it("builds API paths relative to /api", () => {
    expect(apiClient.path("/knowledge")).toBe("/api/knowledge");
  });
});
```

- [ ] **Step 2: Run failing test**

Run:

```bash
pnpm --filter @workbench/web test -- api-hooks.test.tsx
```

Expected: FAIL because API client does not exist.

- [ ] **Step 3: Implement API client**

Create `apps/web/src/api/client.ts`:

```ts
export const apiClient = {
  path(pathname: string) {
    return `/api${pathname}`;
  },
  async get<T>(pathname: string): Promise<T> {
    const response = await fetch(this.path(pathname));
    if (!response.ok) throw new Error(`GET ${pathname} failed`);
    return response.json() as Promise<T>;
  },
  async post<T>(pathname: string, body: unknown): Promise<T> {
    const response = await fetch(this.path(pathname), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    if (!response.ok) throw new Error(`POST ${pathname} failed`);
    return response.json() as Promise<T>;
  }
};
```

Create `apps/web/src/api/hooks.ts` with TanStack Query hooks:

```ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "./client";

export function useApps() {
  return useQuery({
    queryKey: ["apps"],
    queryFn: () => apiClient.get<{ modules: unknown[] }>("/apps")
  });
}

export function useKnowledgeItems() {
  return useQuery({
    queryKey: ["knowledge"],
    queryFn: () => apiClient.get<{ items: unknown[] }>("/knowledge")
  });
}

export function useCreateKnowledgeItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: unknown) => apiClient.post("/knowledge", body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["knowledge"] })
  });
}

export function useProjects() {
  return useQuery({
    queryKey: ["projects"],
    queryFn: () => apiClient.get<{ projects: unknown[] }>("/projects")
  });
}

export function useCreateProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: unknown) => apiClient.post("/projects", body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["projects"] })
  });
}

export function useCreateTask(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: unknown) => apiClient.post(`/projects/${projectId}/tasks`, body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["projects"] })
  });
}

export function useContentDrafts() {
  return useQuery({
    queryKey: ["content"],
    queryFn: () => apiClient.get<{ drafts: unknown[] }>("/content")
  });
}

export function useCreateContentDraft() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: unknown) => apiClient.post("/content", body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["content"] })
  });
}

export function useRunAICommand() {
  return useMutation({
    mutationFn: (body: unknown) => apiClient.post<{ result: unknown }>("/ai/command", body)
  });
}
```

- [ ] **Step 4: Wrap app with QueryClientProvider**

Create `apps/web/src/app/App.tsx`:

```tsx
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "react-router-dom";
import { router } from "./router";

const queryClient = new QueryClient();

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
}
```

Update `main.tsx` to render `<App />`.

- [ ] **Step 5: Run API client tests**

Run:

```bash
pnpm --filter @workbench/web test -- api-hooks.test.tsx
```

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add apps/web
git commit -m "feat: add web API client and query hooks"
```

---

### Task 9: MVP Pages And CRUD UI

**Files:**
- Create: `apps/web/src/components/DataEmptyState.tsx`
- Create: `apps/web/src/modules/dashboard/DashboardPage.tsx`
- Create: `apps/web/src/modules/knowledge/KnowledgePage.tsx`
- Create: `apps/web/src/modules/projects/ProjectsPage.tsx`
- Create: `apps/web/src/modules/content/ContentPage.tsx`
- Create: `apps/web/src/modules/apps/AppsPage.tsx`
- Create: `apps/web/src/modules/settings/SettingsPage.tsx`
- Modify: `apps/web/src/app/router.tsx`
- Create: `apps/web/tests/module-pages.test.tsx`

- [ ] **Step 1: Write failing page tests**

Create `apps/web/tests/module-pages.test.tsx`:

```tsx
import "@testing-library/jest-dom/vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { DashboardPage } from "../src/modules/dashboard/DashboardPage";
import { AppsPage } from "../src/modules/apps/AppsPage";

vi.stubGlobal("fetch", vi.fn(async (url: string) => {
  if (url.endsWith("/api/apps")) {
    return Response.json({
      modules: [
        { id: "knowledge", name: "Knowledge", aiActions: [{ id: "knowledge.summarize" }] }
      ]
    });
  }
  return Response.json({ items: [], projects: [], drafts: [] });
}));

function renderWithQuery(ui: React.ReactNode) {
  const client = new QueryClient();
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

describe("MVP pages", () => {
  it("renders the dashboard command focus", () => {
    renderWithQuery(<DashboardPage />);
    expect(screen.getByText("AI Workbench")).toBeInTheDocument();
    expect(screen.getByText("Knowledge to projects to content")).toBeInTheDocument();
  });

  it("renders app manifests", async () => {
    renderWithQuery(<AppsPage />);
    expect(await screen.findByText("Knowledge")).toBeInTheDocument();
    expect(await screen.findByText("knowledge.summarize")).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run failing page tests**

Run:

```bash
pnpm --filter @workbench/web test -- module-pages.test.tsx
```

Expected: FAIL because pages do not exist.

- [ ] **Step 3: Implement shared empty state**

Create `apps/web/src/components/DataEmptyState.tsx`:

```tsx
interface DataEmptyStateProps {
  title: string;
  description: string;
}

export function DataEmptyState({ title, description }: DataEmptyStateProps) {
  return (
    <div className="rounded-md border border-dashed border-slate-300 bg-white p-6">
      <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
      <p className="mt-2 text-sm text-slate-500">{description}</p>
    </div>
  );
}
```

- [ ] **Step 4: Implement Dashboard and Apps pages**

Create `apps/web/src/modules/dashboard/DashboardPage.tsx`:

```tsx
import { useWorkbenchStore } from "../../stores/workbench-store";

export function DashboardPage() {
  const openCommand = useWorkbenchStore((state) => state.openCommand);

  return (
    <div className="space-y-6">
      <section className="rounded-md border border-slate-200 bg-white p-6">
        <p className="text-sm font-medium text-slate-500">Knowledge to projects to content</p>
        <h1 className="mt-2 text-3xl font-semibold text-slate-950">AI Workbench</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
          Capture material, ask AI to make sense of it, turn ideas into projects, and generate usable drafts.
        </p>
        <button className="mt-5 rounded-md bg-slate-950 px-4 py-2 text-sm text-white" onClick={openCommand}>
          Ask AI
        </button>
      </section>
      <section className="grid gap-4 md:grid-cols-3">
        {["Recent knowledge", "Active projects", "Drafts"].map((title) => (
          <div key={title} className="rounded-md border border-slate-200 bg-white p-4">
            <h2 className="text-sm font-semibold text-slate-950">{title}</h2>
            <p className="mt-2 text-sm text-slate-500">New activity will appear here.</p>
          </div>
        ))}
      </section>
    </div>
  );
}
```

Create `apps/web/src/modules/apps/AppsPage.tsx`:

```tsx
import { useApps } from "../../api/hooks";
import { DataEmptyState } from "../../components/DataEmptyState";

interface AppModule {
  id: string;
  name: string;
  description?: string;
  aiActions?: Array<{ id: string; label?: string }>;
}

export function AppsPage() {
  const { data, isLoading } = useApps();
  const modules = (data?.modules ?? []) as AppModule[];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold text-slate-950">Apps</h1>
        <p className="mt-1 text-sm text-slate-500">Built-in modules registered through manifests.</p>
      </div>
      {isLoading ? <p className="text-sm text-slate-500">Loading apps...</p> : null}
      {!isLoading && modules.length === 0 ? (
        <DataEmptyState title="No apps found" description="Built-in module manifests will appear here." />
      ) : null}
      <div className="grid gap-4 md:grid-cols-3">
        {modules.map((module) => (
          <article key={module.id} className="rounded-md border border-slate-200 bg-white p-4">
            <p className="text-xs font-medium uppercase text-slate-500">{module.id}</p>
            <h2 className="mt-1 text-base font-semibold text-slate-950">{module.name}</h2>
            <p className="mt-2 text-sm text-slate-500">{module.description}</p>
            <div className="mt-4 space-y-1">
              {(module.aiActions ?? []).map((action) => (
                <p key={action.id} className="rounded bg-slate-100 px-2 py-1 text-xs text-slate-700">
                  {action.id}
                </p>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 5: Implement Knowledge, Projects, Content, and Settings pages**

Create `apps/web/src/modules/knowledge/KnowledgePage.tsx`:

```tsx
import { FormEvent, useState } from "react";
import { useCreateKnowledgeItem, useKnowledgeItems } from "../../api/hooks";
import { DataEmptyState } from "../../components/DataEmptyState";

interface KnowledgeItem {
  id: string;
  title: string;
  body: string;
}

export function KnowledgePage() {
  const { data } = useKnowledgeItems();
  const createKnowledge = useCreateKnowledgeItem();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const items = (data?.items ?? []) as KnowledgeItem[];

  async function submit(event: FormEvent) {
    event.preventDefault();
    await createKnowledge.mutateAsync({ title, body, sourceType: "note", tags: [] });
    setTitle("");
    setBody("");
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold text-slate-950">Knowledge</h1>
        <p className="mt-1 text-sm text-slate-500">Capture source material for AI summaries and planning.</p>
      </div>
      <form className="rounded-md border border-slate-200 bg-white p-4" onSubmit={submit}>
        <div className="grid gap-3">
          <label className="grid gap-1 text-sm font-medium text-slate-700">
            Title
            <input className="rounded-md border border-slate-200 px-3 py-2" value={title} onChange={(event) => setTitle(event.target.value)} />
          </label>
          <label className="grid gap-1 text-sm font-medium text-slate-700">
            Body
            <textarea className="min-h-28 rounded-md border border-slate-200 px-3 py-2" value={body} onChange={(event) => setBody(event.target.value)} />
          </label>
        </div>
        <button className="mt-4 rounded-md bg-slate-950 px-4 py-2 text-sm text-white" type="submit">
          Create knowledge
        </button>
      </form>
      {items.length === 0 ? <DataEmptyState title="No knowledge yet" description="Create your first source above." /> : null}
      <div className="grid gap-3">
        {items.map((item) => (
          <article key={item.id} className="rounded-md border border-slate-200 bg-white p-4">
            <h2 className="font-semibold text-slate-950">{item.title}</h2>
            <p className="mt-2 text-sm text-slate-600">{item.body}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
```

Create `apps/web/src/modules/projects/ProjectsPage.tsx`:

```tsx
import { FormEvent, useState } from "react";
import { useCreateProject, useProjects } from "../../api/hooks";
import { DataEmptyState } from "../../components/DataEmptyState";

interface Project {
  id: string;
  name: string;
  goal: string;
  status: string;
}

export function ProjectsPage() {
  const { data } = useProjects();
  const createProject = useCreateProject();
  const [name, setName] = useState("");
  const [goal, setGoal] = useState("");
  const projects = (data?.projects ?? []) as Project[];

  async function submit(event: FormEvent) {
    event.preventDefault();
    await createProject.mutateAsync({ name, goal, status: "active", priority: "medium" });
    setName("");
    setGoal("");
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold text-slate-950">Projects</h1>
        <p className="mt-1 text-sm text-slate-500">Turn ideas into plans and tasks.</p>
      </div>
      <form className="rounded-md border border-slate-200 bg-white p-4" onSubmit={submit}>
        <div className="grid gap-3">
          <label className="grid gap-1 text-sm font-medium text-slate-700">
            Name
            <input className="rounded-md border border-slate-200 px-3 py-2" value={name} onChange={(event) => setName(event.target.value)} />
          </label>
          <label className="grid gap-1 text-sm font-medium text-slate-700">
            Goal
            <textarea className="min-h-24 rounded-md border border-slate-200 px-3 py-2" value={goal} onChange={(event) => setGoal(event.target.value)} />
          </label>
        </div>
        <button className="mt-4 rounded-md bg-slate-950 px-4 py-2 text-sm text-white" type="submit">
          Create project
        </button>
      </form>
      {projects.length === 0 ? <DataEmptyState title="No projects yet" description="Create a project to start planning." /> : null}
      <div className="grid gap-3">
        {projects.map((project) => (
          <article key={project.id} className="rounded-md border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-semibold text-slate-950">{project.name}</h2>
              <span className="rounded bg-slate-100 px-2 py-1 text-xs text-slate-600">{project.status}</span>
            </div>
            <p className="mt-2 text-sm text-slate-600">{project.goal}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
```

Create `apps/web/src/modules/content/ContentPage.tsx`:

```tsx
import { FormEvent, useState } from "react";
import { useContentDrafts, useCreateContentDraft } from "../../api/hooks";
import { DataEmptyState } from "../../components/DataEmptyState";

interface Draft {
  id: string;
  title: string;
  body: string;
  contentType: string;
}

export function ContentPage() {
  const { data } = useContentDrafts();
  const createDraft = useCreateContentDraft();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const drafts = (data?.drafts ?? []) as Draft[];

  async function submit(event: FormEvent) {
    event.preventDefault();
    await createDraft.mutateAsync({ title, body, contentType: "article", status: "draft" });
    setTitle("");
    setBody("");
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold text-slate-950">Content</h1>
        <p className="mt-1 text-sm text-slate-500">Generate and refine drafts from your workbench context.</p>
      </div>
      <form className="rounded-md border border-slate-200 bg-white p-4" onSubmit={submit}>
        <div className="grid gap-3">
          <label className="grid gap-1 text-sm font-medium text-slate-700">
            Title
            <input className="rounded-md border border-slate-200 px-3 py-2" value={title} onChange={(event) => setTitle(event.target.value)} />
          </label>
          <label className="grid gap-1 text-sm font-medium text-slate-700">
            Body
            <textarea className="min-h-28 rounded-md border border-slate-200 px-3 py-2" value={body} onChange={(event) => setBody(event.target.value)} />
          </label>
        </div>
        <button className="mt-4 rounded-md bg-slate-950 px-4 py-2 text-sm text-white" type="submit">
          Create draft
        </button>
      </form>
      {drafts.length === 0 ? <DataEmptyState title="No drafts yet" description="Create or generate a draft to begin." /> : null}
      <div className="grid gap-3">
        {drafts.map((draft) => (
          <article key={draft.id} className="rounded-md border border-slate-200 bg-white p-4">
            <p className="text-xs font-medium uppercase text-slate-500">{draft.contentType}</p>
            <h2 className="mt-1 font-semibold text-slate-950">{draft.title}</h2>
            <p className="mt-2 text-sm text-slate-600">{draft.body}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
```

Create `apps/web/src/modules/settings/SettingsPage.tsx`:

```tsx
export function SettingsPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold text-slate-950">Settings</h1>
        <p className="mt-1 text-sm text-slate-500">Configure local model preferences and environment variables.</p>
      </div>
      <section className="rounded-md border border-slate-200 bg-white p-4">
        <h2 className="text-sm font-semibold text-slate-950">AI provider</h2>
        <p className="mt-2 text-sm text-slate-600">
          Use <code className="rounded bg-slate-100 px-1">.env</code> for OPENAI_API_KEY. API keys are never stored in browser state.
        </p>
      </section>
    </div>
  );
}
```

All three CRUD pages must use `DataEmptyState` when their list is empty.

- [ ] **Step 6: Wire routes**

Update `apps/web/src/app/router.tsx`:

```tsx
import { createBrowserRouter } from "react-router-dom";
import { AppShell } from "../shell/AppShell";
import { AppsPage } from "../modules/apps/AppsPage";
import { ContentPage } from "../modules/content/ContentPage";
import { DashboardPage } from "../modules/dashboard/DashboardPage";
import { KnowledgePage } from "../modules/knowledge/KnowledgePage";
import { ProjectsPage } from "../modules/projects/ProjectsPage";
import { SettingsPage } from "../modules/settings/SettingsPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <AppShell />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: "knowledge", element: <KnowledgePage /> },
      { path: "projects", element: <ProjectsPage /> },
      { path: "content", element: <ContentPage /> },
      { path: "apps", element: <AppsPage /> },
      { path: "settings", element: <SettingsPage /> }
    ]
  }
]);
```

- [ ] **Step 7: Run page tests**

Run:

```bash
pnpm --filter @workbench/web test -- module-pages.test.tsx
```

Expected: PASS.

- [ ] **Step 8: Commit**

```bash
git add apps/web
git commit -m "feat: add MVP workbench pages"
```

---

### Task 10: AI Command Center UI And Preview Flow

**Files:**
- Create: `apps/web/src/components/AICommandCenter.tsx`
- Create: `apps/web/src/components/PreviewPanel.tsx`
- Modify: `apps/web/src/shell/AppShell.tsx`
- Modify: `apps/web/src/modules/dashboard/DashboardPage.tsx`
- Create: `apps/web/tests/command-center.test.tsx`

- [ ] **Step 1: Write failing command center tests**

Create `apps/web/tests/command-center.test.tsx`:

```tsx
import "@testing-library/jest-dom/vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AICommandCenter } from "../src/components/AICommandCenter";
import { useWorkbenchStore } from "../src/stores/workbench-store";

vi.stubGlobal("fetch", vi.fn(async () => Response.json({
  result: {
    actionId: "knowledge.summarize",
    title: "Knowledge summary",
    preview: "Mock result",
    persistable: true,
    targetType: "knowledge",
    metadata: {}
  }
})));

function renderWithQuery(ui: React.ReactNode) {
  const client = new QueryClient();
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

describe("AICommandCenter", () => {
  it("runs a command and shows a preview", async () => {
    useWorkbenchStore.getState().openCommand();
    renderWithQuery(<AICommandCenter />);

    fireEvent.change(screen.getByPlaceholderText("Ask AI or run a command"), {
      target: { value: "Summarize this" }
    });
    fireEvent.click(screen.getByText("Run"));

    await waitFor(() => expect(screen.getByText("Knowledge summary")).toBeInTheDocument());
    expect(screen.getByText("Mock result")).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run failing command tests**

Run:

```bash
pnpm --filter @workbench/web test -- command-center.test.tsx
```

Expected: FAIL because `AICommandCenter` does not exist.

- [ ] **Step 3: Implement PreviewPanel**

Create `apps/web/src/components/PreviewPanel.tsx`:

```tsx
interface PreviewPanelProps {
  title: string;
  actionId: string;
  preview: string;
  onClose: () => void;
}

export function PreviewPanel({ title, actionId, preview, onClose }: PreviewPanelProps) {
  return (
    <section className="rounded-md border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase text-slate-500">{actionId}</p>
          <h3 className="mt-1 text-base font-semibold text-slate-950">{title}</h3>
        </div>
        <button className="text-sm text-slate-500 hover:text-slate-900" onClick={onClose}>
          Close
        </button>
      </div>
      <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-slate-700">{preview}</p>
      <div className="mt-4 flex gap-2">
        <button className="rounded-md bg-slate-950 px-3 py-2 text-sm text-white">Save result</button>
        <button className="rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-700">Copy</button>
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Implement AICommandCenter**

Create `apps/web/src/components/AICommandCenter.tsx`:

```tsx
import { FormEvent, useState } from "react";
import { useRunAICommand } from "../api/hooks";
import { useWorkbenchStore } from "../stores/workbench-store";
import { PreviewPanel } from "./PreviewPanel";

interface CommandResult {
  actionId: string;
  title: string;
  preview: string;
}

export function AICommandCenter() {
  const open = useWorkbenchStore((state) => state.commandOpen);
  const close = useWorkbenchStore((state) => state.closeCommand);
  const context = useWorkbenchStore((state) => state.currentContext);
  const [input, setInput] = useState("");
  const [result, setResult] = useState<CommandResult | null>(null);
  const mutation = useRunAICommand();

  if (!open) return null;

  async function submit(event: FormEvent) {
    event.preventDefault();
    const response = await mutation.mutateAsync({ input, context });
    setResult((response as { result: CommandResult }).result);
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/30 p-6">
      <div className="mx-auto max-w-3xl rounded-md bg-slate-50 p-4 shadow-xl">
        <form onSubmit={submit} className="flex gap-2">
          <input
            className="min-w-0 flex-1 rounded-md border border-slate-200 bg-white px-3 py-2"
            placeholder="Ask AI or run a command"
            value={input}
            onChange={(event) => setInput(event.target.value)}
          />
          <button className="rounded-md bg-slate-950 px-4 py-2 text-white" type="submit">
            Run
          </button>
          <button className="rounded-md border border-slate-200 px-4 py-2" type="button" onClick={close}>
            Cancel
          </button>
        </form>
        <div className="mt-4">
          {result ? (
            <PreviewPanel
              title={result.title}
              actionId={result.actionId}
              preview={result.preview}
              onClose={() => setResult(null)}
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 5: Mount command center and keyboard shortcut**

Modify `AppShell.tsx` to render `<AICommandCenter />` and attach a `keydown` listener for `metaKey || ctrlKey` plus `k`. Use `event.preventDefault()` before opening the store command state.

- [ ] **Step 6: Run command center tests**

Run:

```bash
pnpm --filter @workbench/web test -- command-center.test.tsx
```

Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add apps/web
git commit -m "feat: add AI command center preview flow"
```

---

### Task 11: End-To-End Flow, Verification, And Developer Docs

**Files:**
- Create: `playwright.config.ts`
- Create: `e2e/workbench-flow.spec.ts`
- Create: `README.md`
- Modify: `package.json`

- [ ] **Step 1: Write E2E smoke test**

Create `playwright.config.ts`:

```ts
import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  webServer: [
    {
      command: "pnpm --filter @workbench/server dev",
      url: "http://localhost:8787/api/apps",
      reuseExistingServer: true
    },
    {
      command: "pnpm --filter @workbench/web dev",
      url: "http://localhost:5173",
      reuseExistingServer: true
    }
  ],
  use: {
    baseURL: "http://localhost:5173"
  }
});
```

Create `e2e/workbench-flow.spec.ts`:

```ts
import { expect, test } from "@playwright/test";

test("knowledge to AI preview flow", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("AI Workbench")).toBeVisible();

  await page.getByRole("link", { name: "Knowledge" }).click();
  await page.getByLabel("Title").fill("Workbench source");
  await page.getByLabel("Body").fill("A personal AI workbench captures knowledge and turns it into action.");
  await page.getByRole("button", { name: "Create knowledge" }).click();
  await expect(page.getByText("Workbench source")).toBeVisible();

  await page.keyboard.press(process.platform === "darwin" ? "Meta+K" : "Control+K");
  await page.getByPlaceholder("Ask AI or run a command").fill("Summarize this source");
  await page.getByRole("button", { name: "Run" }).click();
  await expect(page.getByText("Knowledge summary")).toBeVisible();
});
```

- [ ] **Step 2: Add README**

Create `README.md`:

````md
# Personal AI Workbench

Personal AI workbench MVP built with React, Vite, Tailwind CSS 4, Fastify, SQLite, Drizzle, Zustand, TanStack Query, and the Vercel AI SDK.

## Setup

```bash
pnpm install
cp .env.example .env
pnpm dev
```

The web app runs at `http://localhost:5173`.
The API runs at `http://localhost:8787`.

## AI Runtime

The default development runtime can use the mock provider. To use OpenAI through the Vercel AI SDK, set:

```bash
AI_PROVIDER=openai
OPENAI_API_KEY=your_key
OPENAI_MODEL=gpt-4.1-mini
```

## Verification

```bash
pnpm -w typecheck
pnpm -w test
pnpm -w build
pnpm -w test:e2e
````

- [ ] **Step 3: Run full verification**

Run:

```bash
pnpm -w typecheck
pnpm -w test
pnpm -w build
pnpm -w test:e2e
```

Expected:

- Typecheck passes.
- Unit and API tests pass.
- Web and server builds pass.
- Playwright smoke test passes.

- [ ] **Step 4: Fix verification failures using systematic debugging**

If any command fails, use `superpowers:systematic-debugging` before changing code. Capture the failing command, inspect the exact error, identify the smallest cause, then patch only the responsible files.

- [ ] **Step 5: Commit**

```bash
git add README.md playwright.config.ts e2e package.json apps packages
git commit -m "test: add MVP smoke flow and docs"
```

---

## Self-Review

Spec coverage:

- Workbench shell: Task 7 and Task 9.
- Module registry and manifests: Task 2, Task 3, and Task 5.
- Knowledge, Projects, Content modules: Task 3, Task 4, Task 5, and Task 9.
- Node/Fastify/SQLite backend: Task 4 and Task 5.
- AI command center and AgentRuntime: Task 6 and Task 10.
- Vercel AI SDK adapter with mockable tests: Task 6.
- Zustand state and TanStack Query server state: Task 7 and Task 8.
- AI run history: Task 4 and Task 6.
- Apps and Settings pages: Task 9.
- Preview-before-persist flow: Task 6 and Task 10.
- MVP end-to-end verification: Task 11.

Placeholder scan:

- No TBD markers.
- No TODO markers.
- No "implement later" instructions.
- Steps that change code include exact file targets and code patterns.

Type consistency:

- Shared request/result types are defined in `@workbench/core` and reused by server and web.
- Module action ids are consistent: `knowledge.summarize`, `projects.breakdown`, `content.generateDraft`.
- Route response names are consistent: `items`, `projects`, `drafts`, `modules`, and `result`.
- Zustand store names are consistent: `commandOpen`, `openCommand`, `closeCommand`, and `currentContext`.

Execution note:

- Do not implement remote plugin loading, visual workflows, user accounts, billing, or multi-agent orchestration in this MVP.
- Keep built-in modules always enabled.
- Keep `.env` out of git and use `.env.example` for documentation.
