import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Builds a flat, relative-path bundle into /docs so GitHub Pages can serve it from the repo.
export default defineConfig({
  base: "./",
  plugins: [react()],
  build: {
    outDir: "docs",
    emptyOutDir: true,
    cssCodeSplit: false,
    rollupOptions: {
      output: {
        entryFileNames: "app.js",
        chunkFileNames: "chunk-[name].js",
        assetFileNames: "[name][extname]",
      },
    },
  },
});
