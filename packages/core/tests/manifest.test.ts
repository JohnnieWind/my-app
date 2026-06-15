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
