// Static SPA build for GitHub Pages (no server runtime).
// GitHub Pages cannot execute TanStack server functions; this build only
// publishes the client shell and relies on the 404.html SPA fallback.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

const base = process.env["PAGES_BASE"] ?? "/korean-path-learn/";

export default defineConfig({
  nitro: false,
  tanstackStart: {
    // Do not prerender route links: the router base path would be crawled
    // as a nested path and generate duplicate /korean-path-learn prefixes.
    spa: { enabled: true },
    prerender: { enabled: false },
  },
  vite: {
    base,
  },
});
