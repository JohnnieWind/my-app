import type { AppDatabase } from "../db/client";
import { aiRuns } from "../db/schema";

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

type AiRunRow = typeof aiRuns.$inferSelect;

export interface AiRun {
  id: string;
  input: string;
  context: unknown | null;
  actionId: string;
  promptVersion: string;
  model: string;
  output: string;
  status: string;
  error: string | null;
  latencyMs: number;
  createdAt: number;
}

function toAiRun(row: AiRunRow): AiRun {
  return {
    id: row.id,
    input: row.input,
    context: row.contextJson == null ? null : JSON.parse(row.contextJson),
    actionId: row.actionId,
    promptVersion: row.promptVersion,
    model: row.model,
    output: row.output,
    status: row.status,
    error: row.error,
    latencyMs: row.latencyMs,
    createdAt: row.createdAt
  };
}

export function createAiRunRepository(db: AppDatabase) {
  return {
    list() {
      return db.select().from(aiRuns).all().map(toAiRun);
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
      return toAiRun(row);
    }
  };
}
