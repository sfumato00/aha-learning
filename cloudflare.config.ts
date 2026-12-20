import { defineConfig } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
  accountId: "a05d2cd52dd76dfca6d4dfe0b296eeec",
  worker: {
    name: "aha-learning",
    compatibilityDate: "2026-12-19",
    entrypoint,
    workersDev: true,
    previewUrls: true,
    assets: {
      htmlHandling: "auto-trailing-slash",
      notFoundHandling: "none",
      runWorkerFirst: ["/api/*"],
    },
    observability: {
      enabled: true,
      logs: { enabled: true },
      traces: { enabled: true, headSamplingRate: 0.1 },
      issues: { enabled: true },
    },
  },
});
