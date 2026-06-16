import { defineConfig } from "@playwright/test";

const reuseExistingServer = !process.env.CI;

export default defineConfig({
  testDir: "./e2e",
  webServer: [
    {
      command:
        "DATABASE_URL=file:./data/e2e-workbench.db AI_PROVIDER=mock pnpm --filter @workbench/server dev",
      url: "http://localhost:8787/api/apps",
      reuseExistingServer
    },
    {
      command: "pnpm --filter @workbench/web dev",
      url: "http://localhost:5173",
      reuseExistingServer
    }
  ],
  use: {
    baseURL: "http://localhost:5173"
  }
});
