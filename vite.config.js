import process from "node:process";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import tailwindcss from "@tailwindcss/vite";
// https://vite.dev/config/
export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd());
  // A literal guard lets the bundler omit unreachable mock import chunks.
  const includeMocks =
    command !== "build" ||
    (env.VITE_USE_MOCKS ?? env.VITE_USE_MOCK) === "true" ||
    env.VITE_ADMIN_MOCK === "true" ||
    env.VITE_CATALOG_MOCK === "true";

  return {
    define: {
      "import.meta.env.LOOPIE_INCLUDE_MOCKS": JSON.stringify(includeMocks),
    },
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
  };
});
