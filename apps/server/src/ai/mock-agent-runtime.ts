import type { AICommandRequest, AICommandResult } from "@workbench/core";
import type { AgentRuntime } from "./agent-runtime";
import { inferActionId } from "./command-router";

export class MockAgentRuntime implements AgentRuntime {
  readonly modelLabel = "mock";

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
