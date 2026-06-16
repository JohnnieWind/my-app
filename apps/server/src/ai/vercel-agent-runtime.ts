import { generateObject } from "ai";
import { createOpenAI } from "@ai-sdk/openai";
import { aiCommandResultSchema, type AICommandRequest, type AICommandResult } from "@workbench/core";
import type { AgentRuntime } from "./agent-runtime";

export class VercelAgentRuntime implements AgentRuntime {
  readonly modelLabel: string;

  constructor(
    private readonly modelName: string,
    private readonly apiKey?: string
  ) {
    if (!this.apiKey) {
      throw new Error("OPENAI_API_KEY is required for the OpenAI runtime");
    }
    this.modelLabel = this.modelName;
  }

  async runCommand(request: AICommandRequest): Promise<AICommandResult> {
    const openai = createOpenAI({ apiKey: this.apiKey });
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
