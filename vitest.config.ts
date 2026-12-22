import { fileURLToPath } from "node:url"

import { defineConfig } from "vitest/config"

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./", import.meta.url)) } },
  // Rovnaké lomky na konci odkazov ako `trailingSlash` v next.config.ts.
  define: { "process.env.__NEXT_TRAILING_SLASH": "true" },
  test: {
    include: ["tests/**/*.test.{ts,tsx}"],
  },
})
