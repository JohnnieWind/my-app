import { expect, test } from "@playwright/test";

test("knowledge to AI preview flow", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("AI Workbench")).toBeVisible();

  await page.getByRole("link", { name: "Knowledge" }).click();
  await page.getByLabel("Title").fill("Workbench source");
  await page
    .getByLabel("Body")
    .fill("A personal AI workbench captures knowledge and turns it into action.");
  await page.getByRole("button", { name: "Create knowledge" }).click();
  await expect(page.getByText("Workbench source")).toBeVisible();

  await page.keyboard.press(process.platform === "darwin" ? "Meta+K" : "Control+K");
  await page.getByPlaceholder("Ask AI or run a command").fill("Summarize this source");
  await page.getByRole("button", { name: "Run" }).click();
  await expect(page.getByText("Knowledge summary")).toBeVisible();
});
