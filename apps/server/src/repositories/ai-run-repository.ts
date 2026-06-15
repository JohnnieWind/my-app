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
