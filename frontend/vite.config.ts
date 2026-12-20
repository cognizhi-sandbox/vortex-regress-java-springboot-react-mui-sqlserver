import react from "@vitejs/plugin-react";
import type { Plugin } from "vite";
import { defineConfig } from "vitest/config";

/** Where the backend answers: scripts/start.sh sets BACKEND_PORT, 8080 by default. */
const BACKEND = `http://127.0.0.1:${process.env.BACKEND_PORT ?? "8080"}`;

/**
 * Sends `<base>api/...` to the backend's `/api/...`, `<base>actuator/...` (health and metrics,
 * which the acceptance suite reads at the frontend's address) to `/actuator/...`, and
 * `<base>v3/api-docs` (the OpenAPI document, which a spec reads to check what the API offers) to
 * `/v3/api-docs`. Nothing else of the backend is at the frontend's address. The base is known only
 * once the command line is read (the preview serves under a path of its own), so the proxy is set
 * here.
 */
function backendProxy(): Plugin {
  return {
    name: "backend-proxy",
    config(config) {
      const base = config.base ?? "/";
      const root = base.endsWith("/") ? base : `${base}/`;
      const proxy = Object.fromEntries(
        // "v3/api-docs" has no slash after it: the document itself is `/v3/api-docs`.
        ["api/", "actuator/", "v3/api-docs"].map((path) => {
          const prefix = `${root}${path}`;
          return [
            prefix,
            {
              target: BACKEND,
              changeOrigin: true,
              rewrite: (asked: string) => `/${path}${asked.slice(prefix.length)}`,
            },
          ];
        }),
      );
      return { server: { proxy } };
    },
  };
}

export default defineConfig({
  plugins: [react(), backendProxy()],
  server: { port: 5173, strictPort: true },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/test/setup.ts"],
    // Above setup.ts's 5 s wait, so a slow wait reports what the page showed, not a bare timeout.
    testTimeout: 15000,
    include: ["src/**/*.test.{ts,tsx}"],
    // The locked acceptance suite runs on its own (the root's test:acceptance), never here.
    exclude: ["node_modules/**", "dist/**", "../tests/acceptance/**"],
  },
});
