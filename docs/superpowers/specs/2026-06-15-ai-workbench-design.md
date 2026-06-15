# Personal AI Workbench Design

Date: 2026-06-15

## Summary

Build a personal AI workbench that acts as a platform shell for future app ideas. The MVP is a modular workbench with a prominent AI command center, a local Node and SQLite backend, and three built-in modules: Knowledge, Projects, and Content.

The first product loop is:

```text
Knowledge input -> AI summary and Q&A -> Project/task planning -> Content draft generation
```

The MVP should feel like the foundation of a personal AI PaaS, but it should not attempt to build a full plugin marketplace, visual workflow builder, or AI app generator in the first version.

## Goals

- Provide a polished personal workbench shell that can host multiple modules.
- Make AI the primary interaction layer through a global command center and module assistants.
- Support future module expansion through a manifest-based module registry.
- Persist real data locally with a backend, instead of relying on frontend mock data.
- Validate the end-to-end loop across knowledge capture, project planning, and content generation.

## Non-Goals

- Multi-tenant SaaS features.
- Billing, teams, or production-grade authorization.
- Full plugin marketplace or dynamic remote plugin loading.
- Visual workflow orchestration.
- AI generation of complete new apps.
- Cloud deployment infrastructure.

## MVP Scope

The MVP includes:

- Workbench shell with navigation, dashboard, command center, settings, and shared layout.
- Module registry based on code registration plus manifest metadata.
- Built-in Knowledge, Projects, and Content modules.
- Node backend with SQLite persistence.
- Vercel AI SDK-based agent runtime.
- AI run history and prompt metadata.
- Zustand for client-side workbench UI state.
- TanStack Query for server data fetching, caching, and invalidation.

## Product Shape

The workbench uses an "A + B" hybrid layout:

- The information architecture is a modular platform console.
- The primary interaction pattern is an AI command-first experience.

Main navigation:

- Dashboard
- Knowledge
- Projects
- Content
- Apps
- Settings

Dashboard contains:

- Global AI Command Bar.
- Recommended AI actions.
- Recent knowledge items.
- Active projects.
- Recent content drafts.
- AI run history summary.
- Context panel for the selected object.

Each module page shares the same shell conventions:

- Module title and description.
- Module-local search or filters.
- Module assistant actions.
- List and detail region.
- Contextual AI actions based on the selected object.

The Apps page lists enabled and available modules. In the MVP it shows built-in modules and their manifest metadata. Later it can evolve into a module marketplace or AI App Builder entry point.

## Module System

The module system uses a hybrid approach:

- Modules are implemented as code for maximum flexibility.
- Each module exposes a manifest so the platform can discover routes, navigation entries, permissions, data resources, and AI actions.

A module contains:

- `manifest`: id, name, icon, route, category, description, required capabilities, data resources, and AI actions.
- Frontend entry: React page components.
- Backend routes: Fastify route registration.
- AI actions: typed actions that can be exposed as tools.
- Data resources: SQLite-backed entities or shared domain objects.
- Navigation metadata: where the module appears in the shell and command center.

Initial module boundaries:

- Knowledge owns sources, notes, summaries, tags, and source metadata.
- Projects owns projects, tasks, plans, status, priority, and source associations.
- Content owns drafts, content type, templates, generated text, and source/project associations.
- AI Core owns command parsing, model calls, prompt templates, tool registration, action routing, and AI run logs.
- Workbench Shell owns layout, navigation, settings UI, global command state, and cross-module context.

## AI Architecture

The AI layer has two user-facing surfaces:

- Global AI Command Center.
- Module-specific AI Assistant.

Global AI Command Center responsibilities:

- Interpret user intent.
- Route commands to module actions.
- Carry page context into the command when relevant.
- Return previewable results before writing data.

Module assistant responsibilities:

- Knowledge Assistant: summarize, tag, extract key points, answer questions about saved material.
- Projects Assistant: break ideas into projects, generate tasks, prioritize, and suggest next steps.
- Content Assistant: generate drafts, outlines, titles, scripts, and short-form notes from selected knowledge and projects.

Internal flow:

```text
AI Command -> AgentRuntime -> Tool Registry -> Module Action -> Result Preview -> Optional Persist
```

The MVP AgentRuntime should use the Vercel AI SDK because it fits the TypeScript, React, Node, streaming, tool-calling, structured-output use case. The runtime should be wrapped behind an internal `AgentRuntime` interface, with provider adapters so future versions can integrate OpenAI Agents SDK or LangGraph if more complex multi-agent orchestration is needed.

Planned packages:

- `ai`
- `@ai-sdk/openai`
- `zod`

Potential future adapters:

- OpenAI Agents SDK for OpenAI-first multi-agent handoffs, tracing, sessions, and guardrails.
- LangGraph for long-running stateful agent graphs with human approval and durable orchestration.

AI calls should log:

- Input content.
- Context object references.
- Routed action.
- Prompt version.
- Model/provider.
- Output result.
- Success or failure status.
- Latency and timestamps.

## Backend Architecture

The backend uses Node, Fastify, and SQLite.

Backend layers:

- API Layer: REST routes such as `/api/knowledge`, `/api/projects`, `/api/content`, and `/api/ai/command`.
- Module Registry: reads module manifests and registers routes, actions, and navigation metadata.
- AgentRuntime: wraps Vercel AI SDK model calls, streaming responses, tool calls, and structured output.
- Tool Registry: exposes module AI actions as callable tools.
- Repository Layer: owns SQLite access.
- Settings and Secrets: stores non-sensitive preferences locally; API keys are read from `.env`.

Recommended database access library: Drizzle ORM, with schema and migrations checked into the repo.

## Data Model

Initial SQLite tables:

- `modules`: module metadata and enabled state.
- `knowledge_items`: title, body, source URL, source type, summary, tags, timestamps.
- `projects`: name, goal, status, priority, timestamps.
- `tasks`: project id, title, description, status, priority, due date, timestamps.
- `content_drafts`: title, content type, body, status, linked knowledge/project references, timestamps.
- `ai_prompts`: action id, prompt name, prompt body, version, timestamps.
- `ai_runs`: input, context references, action id, prompt version, model, output, status, error, latency, timestamps.
- `app_settings`: key-value settings for local preferences.

Cross-module relationships should be explicit enough to support the MVP loop:

- Knowledge items can be linked to projects and content drafts.
- Projects can reference knowledge items.
- Content drafts can reference knowledge items and projects.
- AI runs can reference any of these objects through typed context references.

## Frontend Architecture

Technology choices:

- React.
- Vite.
- Tailwind CSS 4.
- TypeScript.
- React Router.
- Zustand.
- TanStack Query.
- Lucide React.
- Zod for shared validation schemas.

State ownership:

- Zustand owns client-side workbench state: sidebar collapse, command center open state, current context object, selected module, UI preferences, and temporary command drafts.
- TanStack Query owns server data: lists, details, mutations, AI run history, and cache invalidation.
- React local state owns short-lived component state such as form fields inside dialogs.

Suggested source structure:

```text
apps/
  web/
    src/
      app/
      shell/
      modules/
      routes/
      stores/
      api/
  server/
    src/
      api/
      modules/
      ai/
      db/
      settings/
packages/
  core/
    src/
      manifest/
      actions/
      schemas/
  modules/
    knowledge/
    projects/
    content/
```

The first implementation should use a pnpm workspace with `apps/*` and `packages/*`. This keeps the module and shared-core boundaries explicit without adding heavier monorepo orchestration.

## MVP Pages

### Dashboard

- Global AI Command Bar.
- Recommended actions.
- Recent knowledge cards.
- Active project summary.
- Recent drafts.
- Recent AI runs.
- Context panel.

### Knowledge

- Create, edit, and delete knowledge items.
- Add source URL, title, body, and tags.
- Generate AI summary.
- Ask questions about a selected knowledge item.
- Create project or draft from selected knowledge.

### Projects

- Create, edit, and delete projects.
- Create and update tasks.
- Change project and task status.
- Use AI to break a project idea into tasks.
- Generate content outline from a project.

### Content

- Create, edit, and delete drafts.
- Select draft type such as article, note, script, or outline.
- Generate draft from knowledge or project context.
- Preview AI output before saving.

### Apps

- List built-in modules.
- Show manifest metadata.
- Show AI actions exposed by each module.
- Treat built-in modules as always enabled in the MVP.

### Settings

- Configure model provider, base URL, default model, and UI preferences.
- Show `.env` guidance for API keys.
- Do not save API keys in frontend local storage.

## Key Interactions

- `Cmd/Ctrl + K` opens the global AI command center.
- AI commands can run from any page.
- Commands include current page context when available.
- AI output is previewed before creating or modifying persistent objects.
- Module assistants expose contextual actions near relevant objects.
- Dashboard recommendations come from recent data and registered module actions.

## Error Handling

- Backend validation errors return structured JSON with field-level details when possible.
- AI runtime errors show a friendly message and log the failed run in `ai_runs`.
- Missing API key errors point the user to `.env` setup.
- Failed module action routing returns a clear "action unavailable" response with the requested action id.
- SQLite errors are logged server-side and surfaced as concise user-facing errors.
- Frontend mutations use optimistic UI only where rollback is trivial; otherwise they wait for server success.

## Testing Strategy

Unit tests with Vitest:

- Manifest schema validation.
- Module registry discovery.
- AI action routing.
- Tool parameter validation.
- Repository CRUD functions.

API tests:

- Knowledge CRUD.
- Project and task CRUD.
- Content draft CRUD.
- AI command route with mocked AgentRuntime.

Frontend tests:

- Dashboard renders.
- Navigation works.
- Command center opens with `Cmd/Ctrl + K`.
- Main module pages load with mocked API responses.

End-to-end smoke tests with Playwright:

- Create a knowledge item.
- Generate or mock a summary.
- Create a project from the knowledge item.
- Generate tasks for the project.
- Generate a content draft from the project.

## MVP Acceptance Criteria

- Workbench opens with Dashboard, navigation, and global AI Command Bar.
- Knowledge, Projects, Content, Apps, and Settings pages are reachable.
- Three built-in modules are registered through manifests and visible in Apps.
- Users can create and edit knowledge items, projects, tasks, and content drafts.
- Global AI command routes at least three actions: summarize knowledge, break down project, and generate draft.
- AI run history is persisted.
- API keys are not exposed to frontend storage.
- The Knowledge -> Projects -> Content loop works end to end.
- Core registry, routing, CRUD APIs, and page smoke tests pass.

## Deferred Capabilities

- Visual workflow builder.
- Full AI App Builder.
- Remote plugin marketplace.
- User accounts and multi-device sync.
- Team collaboration.
- Cloud deployment.
- Long-running multi-agent orchestration.

## Implementation Constraints

- Use pnpm workspaces.
- Use `apps/web`, `apps/server`, `packages/core`, and `packages/modules`.
- Do not add a full component library in the MVP; build with Tailwind CSS 4 and Lucide React.
- Keep built-in modules always enabled.
- Keep remote plugin loading out of scope.
- Keep AI output preview-before-persist as a required interaction.
