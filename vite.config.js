import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import path from "path";
import { resolve } from "path";

export default defineConfig({
  base: "/games/soliter/",
  plugins: [tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    open: true,
    fs: {
      strict: false,
    },
    host: true,
    strictPort: true,
  },
  build: {
    outDir: "./docs",
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve(__dirname, "index.html"),
        rules: resolve(__dirname, "rules.html"),
      },
    },
  },
});