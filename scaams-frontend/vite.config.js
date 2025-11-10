// vite.config.js
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    open: true,
    watch: {
      usePolling: false, // improves speed on Windows
    },
  },
  optimizeDeps: {
    include: ["react", "react-dom", "react-router-dom"],
  },
  build: {
    sourcemap: false,
    chunkSizeWarningLimit: 800,
  },
  esbuild: {
    loader: "jsx", // ensures JSX files are parsed correctly
  },
});
