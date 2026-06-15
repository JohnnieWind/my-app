import { describe, expect, it } from "vitest";
import { moduleManifestSchema } from "@workbench/core";
import { builtInModules } from "../src";

describe("builtInModules", () => {
  it("exports the three MVP modules in navigation order", () => {
    expect(builtInModules.map((module) => module.id)).toEqual([
      "knowledge",
      "projects",
      "content"
    ]);
  });

  it("contains valid manifests with AI actions", () => {
    for (const manifest of builtInModules) {
      expect(() => moduleManifestSchema.parse(manifest)).not.toThrow();
      expect(manifest.enabledByDefault).toBe(true);
      expect(manifest.aiActions.length).toBeGreaterThan(0);
    }
  });
});
