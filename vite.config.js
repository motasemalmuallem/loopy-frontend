import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
// https://vite.dev/config/
export default defineConfig({
  plugins: [
    {
      name: "isolate-middleware-cache",
      config(config) {
        // SSR tests also create Vite servers. Keep their cache separate from the running dev server.
        if (config.server?.middlewareMode) {
          return { cacheDir: "node_modules/.vite-middleware" };
        }
      },
    },
    tailwindcss(),
    react(),
  ],
  optimizeDeps: { include: ["recharts"] },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: "charts-vendor",
              test: /[\\/]node_modules[\\/](recharts|d3-[^\\/]+)[\\/]/,
              includeDependenciesRecursively: false,
            },
          ],
        },
      },
    },
  },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
});
