import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    globals: true,
    coverage: {
      provider: "istanbul",
      reportsDirectory: "coverage",
      reporter: [
        "clover",
        "json",
        "lcov",
        "text",
      ],
      include: [
        "src/**/*.ts",
        "app.ts",
      ],
    },
    include: [
      "**/__tests__/**/*.[jt]s?(x)",
      "**/?(*.)+(spec|test).[jt]s?(x)",
    ],
    exclude: [
      ...configDefaults.exclude,
      "**/dist/**",
    ],
  },
});
