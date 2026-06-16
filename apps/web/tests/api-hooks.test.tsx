import { describe, expect, it } from "vitest";
import { apiClient } from "../src/api/client";

describe("apiClient", () => {
  it("builds API paths relative to /api", () => {
    expect(apiClient.path("/knowledge")).toBe("/api/knowledge");
  });
});
