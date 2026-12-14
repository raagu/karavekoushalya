import { defineConfig, devices } from "@playwright/test";
import { cachedChromium } from "./tests/browser";
import { testSupportEndpoint } from "./tests/campaignFixture";
import { testGuidanceEndpoint } from "./tests/guidanceFixture";

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: "http://127.0.0.1:4173",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    launchOptions: { executablePath: cachedChromium() },
  },
  projects: [
    {
      name: "desktop-chromium",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1280, height: 900 },
      },
    },
    {
      name: "mobile-chromium",
      use: {
        ...devices["iPhone 13"],
        browserName: "chromium",
        viewport: { width: 390, height: 844 },
      },
    },
  ],
  webServer: {
    command: "npm run dev -- --port 4173 --strictPort",
    env: {
      VITE_AGRAHA_SUPPORT_URL: testSupportEndpoint,
      VITE_GUIDANCE_REGISTRATION_URL: testGuidanceEndpoint,
    },
    url: "http://127.0.0.1:4173",
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
});
