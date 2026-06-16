import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError, apiClient } from "../src/api/client";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("apiClient", () => {
  it("builds API paths relative to /api", () => {
    expect(apiClient.path("/knowledge")).toBe("/api/knowledge");
  });

  it("keeps server error details when requests fail", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        Response.json(
          { error: "Invalid knowledge item", details: { fieldErrors: {} } },
          { status: 400 }
        )
      )
    );

    await expect(apiClient.post("/knowledge", {})).rejects.toMatchObject({
      name: "ApiError",
      method: "POST",
      pathname: "/knowledge",
      status: 400,
      body: { error: "Invalid knowledge item" }
    } satisfies Partial<ApiError>);
  });
});
