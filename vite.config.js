import { defineConfig } from "vite";

// The page and its modules live in src/ (ADR-0001). The production build goes to dist/.
// base "./" keeps asset paths relative so the built game works from any folder.
export default defineConfig({
  root: "src",
  base: "./",
  build: {
    outDir: "../dist",
    emptyOutDir: true,
    sourcemap: false,
  },
  server: { open: true },
});
