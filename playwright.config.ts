import { defineConfig, devices } from "@playwright/test";

/** Browser tests. They run against the finished static site in out/. Add `--trace on` to study a failure. */
export default defineConfig({
  testDir: "tests/walkthrough",
  fullyParallel: true,
  workers: 4,
  reporter: "list",
  use: { ...devices["Desktop Chrome"], baseURL: "http://127.0.0.1:4173" },
  webServer: { command: "node scripts/serve-out.mjs", url: "http://127.0.0.1:4173", reuseExistingServer: false },
});
