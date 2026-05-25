import { defineConfig } from "vitest/config";
import { loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  return {
    test: {
      environment: "node",
      globals: true,
      include: ["src/__tests__/**/*.test.ts"],
      exclude: ["dist", "node_modules", "prisma/migrations"],
      testTimeout: 30000,
      env: {
        ...env,
        NODE_ENV: "test"
      }
    }
  };
});
