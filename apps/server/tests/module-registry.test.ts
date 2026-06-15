import { describe, expect, it } from "vitest";
import { createApp } from "../src/app";

describe("module registry API", () => {
  it("returns built-in modules", async () => {
    const app = await createApp({ databaseUrl: "file::memory:", aiProvider: "mock" });
    const response = await app.inject({ method: "GET", url: "/api/apps" });

    expect(response.statusCode).toBe(200);
    expect(response.json().modules.map((module: { id: string }) => module.id)).toEqual([
      "knowledge",
      "projects",
      "content"
    ]);
  });
});
