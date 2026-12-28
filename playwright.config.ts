import { defineConfig, devices } from "@playwright/test";

// `BASE_URL=https://photo-chihab.ashrafchihab.com npm test` checks the live site instead of out/.
const live = process.env.BASE_URL;

export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 4,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: { baseURL: live ?? "http://localhost:3110", screenshot: "only-on-failure", trace: "retain-on-failure" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: live ? undefined : { command: "sh scripts/serve-out.sh", url: "http://localhost:3110" },
});
