import { defineConfig } from "@playwright/test";

/** Checks of the data and the story state. No browser and no server. */
export default defineConfig({ testDir: "tests/unit", fullyParallel: true, workers: 2, reporter: "list" });
