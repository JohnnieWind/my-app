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
