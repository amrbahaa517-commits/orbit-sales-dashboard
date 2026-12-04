import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The repo is flat. dev.html is the Vite entry; publish.mjs copies the build to the repo root
// as index.html, app.js and style.css so GitHub Pages can serve the root.
export default defineConfig({
  base: "./",
  plugins: [react()],
  build: {
    outDir: "_out",
    emptyOutDir: true,
    cssCodeSplit: false,
    rollupOptions: {
      input: "dev.html",
      output: { entryFileNames: "app.js", chunkFileNames: "chunk-[name].js", assetFileNames: "[name][extname]" },
    },
  },
});
