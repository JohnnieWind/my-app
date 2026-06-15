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
