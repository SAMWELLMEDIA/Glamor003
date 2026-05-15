import { defineConfig, type Plugin, type Connect } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";
import runtimeErrorOverlay from "@replit/vite-plugin-runtime-error-modal";

const rawPort = process.env.PORT;

if (!rawPort) {
  throw new Error(
    "PORT environment variable is required but was not provided.",
  );
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

const basePath = process.env.BASE_PATH;

if (!basePath) {
  throw new Error(
    "BASE_PATH environment variable is required but was not provided.",
  );
}

/* ─── Sitemap & Robots content ─────────────────────────────────── */
const SITEMAP_XML = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">

  <url>
    <loc>https://glamour-site.com.ng/</loc>
    <priority>1.0</priority>
  </url>

  <url>
    <loc>https://glamour-site.com.ng/login</loc>
    <priority>0.8</priority>
  </url>

  <url>
    <loc>https://glamour-site.com.ng/register</loc>
    <priority>0.8</priority>
  </url>

  <url>
    <loc>https://glamour-site.com.ng/coming-soon</loc>
    <priority>0.6</priority>
  </url>

  <url>
    <loc>https://glamour-site.com.ng/dashboard</loc>
    <priority>0.7</priority>
  </url>

</urlset>`;

const ROBOTS_TXT = `User-agent: *
Allow: /
Disallow: /admin
Disallow: /dashboard
Disallow: /payment-callback
Disallow: /payment-pending
Disallow: /thank-you

Sitemap: https://glamour-site.com.ng/sitemap.xml
`;

/* ─── Plugin: serve SEO files with correct content-type ────────── */
function addSeoMiddleware(middlewares: Connect.Server) {
  middlewares.use((req, res, next) => {
    const url = req.url?.split("?")[0];

    if (url === "/sitemap.xml") {
      res.setHeader("Content-Type", "application/xml; charset=utf-8");
      res.setHeader("Cache-Control", "public, max-age=86400");
      res.end(SITEMAP_XML);
      return;
    }

    if (url === "/robots.txt") {
      res.setHeader("Content-Type", "text/plain; charset=utf-8");
      res.setHeader("Cache-Control", "public, max-age=86400");
      res.end(ROBOTS_TXT);
      return;
    }

    next();
  });
}

const seoFilesPlugin = (): Plugin => ({
  name: "seo-files",
  configureServer(server) {
    addSeoMiddleware(server.middlewares);
  },
  configurePreviewServer(server) {
    addSeoMiddleware(server.middlewares);
  },
});

export default defineConfig({
  base: basePath,
  plugins: [
    seoFilesPlugin(),
    react(),
    tailwindcss(),
    runtimeErrorOverlay(),
    ...(process.env.NODE_ENV !== "production" &&
    process.env.REPL_ID !== undefined
      ? [
          await import("@replit/vite-plugin-cartographer").then((m) =>
            m.cartographer({
              root: path.resolve(import.meta.dirname, ".."),
            }),
          ),
          await import("@replit/vite-plugin-dev-banner").then((m) =>
            m.devBanner(),
          ),
        ]
      : []),
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
      "@assets": path.resolve(import.meta.dirname, "..", "..", "attached_assets"),
    },
    dedupe: ["react", "react-dom"],
  },
  root: path.resolve(import.meta.dirname),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true,
  },
  server: {
    port,
    host: "0.0.0.0",
    allowedHosts: true,
    headers: {
      "X-Robots-Tag": "index, follow",
    },
    fs: {
      strict: true,
      deny: ["**/.*"],
    },
  },
  preview: {
    port,
    host: "0.0.0.0",
    allowedHosts: true,
    headers: {
      "X-Robots-Tag": "index, follow",
    },
  },
});
