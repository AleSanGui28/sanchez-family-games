import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  test: {
    include: ["tests/{unit,integration,components}/**/*.test.{mjs,tsx}"],
    coverage: {
      provider: "v8",
      include: [
        "src/features/**/domain/*.ts",
        "src/features/timed-turns/rules.ts",
        "src/features/word-bomb/{game,timer,challenges,config}.ts",
        "src/shared/random.ts",
        "src/shared/words/*.ts",
      ],
      reporter: ["text", "html", "lcov"],
      thresholds: { statements: 80, lines: 80, functions: 80, branches: 75 },
    },
  },
});
