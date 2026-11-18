import { resolve } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The private Outbreak developer console (/console/outbreak/) is built in its own pass, after the
// public site, so its React bundle never changes how the public pages are chunked or ordered.
const root = process.cwd();

export default defineConfig({
  base: "./",
  plugins: [react()],
  build: {
    outDir: "dist",
    emptyOutDir: false,
    sourcemap: false,
    rollupOptions: {
      input: {
        outbreakConsole: resolve(root, "console/outbreak/index.html"),
      },
    },
  },
});
