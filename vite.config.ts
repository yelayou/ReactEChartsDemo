import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  // Relative base so the build works from any sub-path (e.g. GitHub Pages).
  base: "./",
  plugins: [react()],
  // ECharts is tree-shaken to bar + line + grid/legend/tooltip; its core alone is ~500 kB.
  build: { chunkSizeWarningLimit: 800 },
});
