import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { describe, expect, it } from "vitest";
import { findEnvFile, loadEnvFile } from "../src/env";

describe("loadEnvFile", () => {
  it("loads missing values from an env file without overriding existing values", () => {
    const directory = mkdtempSync(join(tmpdir(), "workbench-env-"));
    const envFile = join(directory, ".env");
    const target = {
      AI_PROVIDER: "mock"
    } as NodeJS.ProcessEnv;

    writeFileSync(
      envFile,
      [
        "# local runtime config",
        "AI_PROVIDER=openai",
        "OPENAI_API_KEY=\"test-key\"",
        "OPENAI_MODEL='gpt-test'",
        "WEB_ORIGIN=http://localhost:5173"
      ].join("\n")
    );

    try {
      loadEnvFile(envFile, target);
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }

    expect(target).toMatchObject({
      AI_PROVIDER: "mock",
      OPENAI_API_KEY: "test-key",
      OPENAI_MODEL: "gpt-test",
      WEB_ORIGIN: "http://localhost:5173"
    });
  });

  it("finds an env file in parent directories", () => {
    const directory = mkdtempSync(join(tmpdir(), "workbench-env-"));
    const nested = join(directory, "apps", "server");
    const envFile = join(directory, ".env");

    mkdirSync(nested, { recursive: true });
    writeFileSync(envFile, "AI_PROVIDER=mock\n");

    try {
      expect(findEnvFile(nested)).toBe(envFile);
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });
});
