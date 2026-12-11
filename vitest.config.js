import { defineConfig } from "vitest/config";

// Separate from vite.config.js because the app's Vite root is src/, while tests live in tests/.
// environment "node": the game rules must be testable without a browser or GPU (NFR-9, AC-33).
export default defineConfig({
  test: {
    include: ["tests/**/*.test.js"],
    environment: "node",
  },
});
