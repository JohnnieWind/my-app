import type { AICommandRequest, AICommandResult } from "@workbench/core";

export interface AgentRuntime {
  runCommand(request: AICommandRequest): Promise<AICommandResult>;
}
