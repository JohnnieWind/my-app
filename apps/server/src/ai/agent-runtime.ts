import type { AICommandRequest, AICommandResult } from "@workbench/core";

export interface AgentRuntime {
  modelLabel: string;
  runCommand(request: AICommandRequest): Promise<AICommandResult>;
}
