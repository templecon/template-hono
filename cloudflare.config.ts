import { defineConfig } from "cf/config";

export default defineConfig({
    worker: {
        name: "template",
        compatibilityDate: "2026-03-17",
        entrypoint: "./src/index.ts",
        observability: {
            enabled: true,
        },
    },
});
