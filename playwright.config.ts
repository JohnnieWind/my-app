import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  webServer: [
    {
      command: "pnpm --filter @workbench/server dev",
      url: "http://localhost:8787/api/apps",
      reuseExistingServer: true
    },
    {
      command: "pnpm --filter @workbench/web dev",
      url: "http://localhost:5173",
      reuseExistingServer: true
    }
  ],
  use: {
    baseURL: "http://localhost:5173"
  }
});
