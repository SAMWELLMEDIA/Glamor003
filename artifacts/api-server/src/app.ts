import express, { type Express } from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import router from "./routes/index.js";
import { logger } from "./lib/logger.js";

const app: Express = express();

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);
app.use(cors());
app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ extended: true, limit: "15mb" }));

const SITEMAP_XML = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">

  <url>
    <loc>https://velora.com/</loc>
    <priority>1.0</priority>
  </url>

  <url>
    <loc>https://velora.com/login</loc>
    <priority>0.8</priority>
  </url>

  <url>
    <loc>https://velora.com/register</loc>
    <priority>0.8</priority>
  </url>

  <url>
    <loc>https://velora.com/coming-soon</loc>
    <priority>0.6</priority>
  </url>

  <url>
    <loc>https://velora.com/dashboard</loc>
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

Sitemap: https://velora.com/sitemap.xml
`;

app.get("/sitemap.xml", (_req, res) => {
  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=86400");
  res.end(SITEMAP_XML);
});

app.get("/robots.txt", (_req, res) => {
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=86400");
  res.end(ROBOTS_TXT);
});

app.get("/api", (_req, res) => {
  res.json({ status: "ok", service: "Velora API" });
});

app.use("/api", router);

export default app;
