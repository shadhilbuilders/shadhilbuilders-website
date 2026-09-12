import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  test: {
    environment: "node",
    include: [
      "lib/**/*.test.ts",
      "__tests__/**/*.test.ts",
      "app/api/**/__tests__/**/*.test.ts",
      "components/**/*.test.tsx",
    ],
    // Component tests opt into jsdom per-file via a
    // `// @vitest-environment jsdom` comment at the top of the file, so the
    // default stays "node" for the many lib/api tests that don't need a DOM.
    setupFiles: ["./vitest.setup.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "text-summary"],
      include: ["lib/**/*.ts", "components/**/*.tsx"],
      exclude: ["lib/**/*.test.ts", "lib/enquiry-types.ts", "components/**/*.test.tsx"],
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "."),
    },
  },
});