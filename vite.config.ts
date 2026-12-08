import { defineConfig, type Plugin } from "vite";
import fs from "fs";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// Dev only: serve the static career guides built by tools/build-blog.ts (public/<slug>.html,
// public/guides.html) at their clean URLs, as vercel.json's rewrite does in production.
const cleanGuideUrls = (): Plugin => ({
  name: "clean-guide-urls",
  configureServer(server) {
    server.middlewares.use((req, _res, next) => {
      const slug = req.url?.match(/^\/([a-z0-9-]+)\/?(?:[?#].*)?$/)?.[1];
      if (slug && fs.existsSync(path.resolve(__dirname, "public", `${slug}.html`))) req.url = `/${slug}.html`;
      next();
    });
  },
});

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [
    react(),
    cleanGuideUrls(),
    mode === 'development' && componentTagger(),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    rollupOptions: {
      output: {
        // Stable vendor chunks: cached across deploys and downloaded in parallel with app code.
        manualChunks: {
          react: ["react", "react-dom", "react/jsx-runtime", "react-router-dom", "react-helmet-async"],
          motion: ["framer-motion"],
          radix: ["@radix-ui/react-dialog", "@radix-ui/react-dropdown-menu", "@radix-ui/react-accordion", "@radix-ui/react-tooltip", "@radix-ui/react-toast"],
        },
      },
    },
  },
}));
