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
    // One bundle containing Three.js is expected (about 560 KiB). The binding budget is
    // AC-29's 1 MB total, enforced by `npm run check:bundle`, so only warn above 800 kB.
    chunkSizeWarningLimit: 800,
  },
  server: { open: true, port: 5173 },
});
