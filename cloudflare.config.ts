import * as entrypoint from "@tanstack/react-start/server-entry" with { type: "cf-worker" };
import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "portfolio",
    compatibilityDate: "2026-12-17",
    entrypoint,
    workersDev: true,
    observability: { enabled: true },
  },
});
