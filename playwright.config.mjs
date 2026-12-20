import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:4173";

export default defineConfig({
  testDir: "./tests",
  workers: 1,
  timeout: 180000,
  use: { baseURL },
  webServer: {
    command: "python3 -m http.server 4173 --bind 127.0.0.1",
    url: baseURL,
    reuseExistingServer: !process.env.CI,
  },
  projects: [
    {
      name: "chromium-desktop",
      use: { browserName: "chromium", viewport: { width: 1440, height: 900 } },
    },
    {
      name: "webkit-iphone",
      use: { browserName: "webkit", viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
    },
    {
      name: "chromium-small",
      use: { browserName: "chromium", viewport: { width: 375, height: 667 }, isMobile: true, hasTouch: true },
    },
    {
      name: "webkit-small",
      use: { browserName: "webkit", viewport: { width: 375, height: 667 }, isMobile: true, hasTouch: true },
    },
  ],
});
