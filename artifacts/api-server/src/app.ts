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

/* ─── SEO files (embedded in bundle so they work in production) ─── */

const SITEMAP_INDEX = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">

  <url>
    <loc>https://velora-site.com.ng/</loc>
    <priority>1.0</priority>
  </url>

  <url>
    <loc>https://velora-site.com.ng/login</loc>
    <priority>0.8</priority>
  </url>

  <url>
    <loc>https://velora-site.com.ng/register</loc>
    <priority>0.8</priority>
  </url>

  <url>
    <loc>https://velora-site.com.ng/packages</loc>
    <priority>0.8</priority>
  </url>

  <url>
    <loc>https://velora-site.com.ng/dashboard</loc>
    <priority>0.7</priority>
  </url>

</urlset>`;

const SITEMAP_PAGES = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
        xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9
        http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">

  <url>
    <loc>https://velora-site.com.ng/</loc>
    <lastmod>2026-06-22</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>

  <url>
    <loc>https://velora-site.com.ng/register</loc>
    <lastmod>2026-06-22</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.95</priority>
  </url>

  <url>
    <loc>https://velora-site.com.ng/register?package=standard</loc>
    <lastmod>2026-06-22</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.90</priority>
  </url>

  <url>
    <loc>https://velora-site.com.ng/register?package=prime</loc>
    <lastmod>2026-06-22</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.90</priority>
  </url>

  <url>
    <loc>https://velora-site.com.ng/packages</loc>
    <lastmod>2026-06-22</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.85</priority>
  </url>

  <url>
    <loc>https://velora-site.com.ng/login</loc>
    <lastmod>2026-06-22</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
  </url>

</urlset>`;

const SITEMAP_IMAGES = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">

  <url>
    <loc>https://velora-site.com.ng/</loc>
    <image:image>
      <image:loc>https://velora-site.com.ng/opengraph.jpg</image:loc>
      <image:title>Velora — Africa's Digital Earning Platform</image:title>
      <image:caption>Velora digital earning platform — earn daily with 8 income streams</image:caption>
    </image:image>
    <image:image>
      <image:loc>https://velora-site.com.ng/velora-hero.jpeg</image:loc>
      <image:title>Velora Platform Hero — Turn Your Phone Into a Daily Paycheck</image:title>
      <image:caption>Velora members earn daily through AI videos, football quizzes, news reading and more</image:caption>
    </image:image>
    <image:image>
      <image:loc>https://velora-site.com.ng/velora-logo.jpeg</image:loc>
      <image:title>Velora Logo — Africa's Digital Earning Platform</image:title>
      <image:caption>Velora official logo</image:caption>
    </image:image>
  </url>

  <url>
    <loc>https://velora-site.com.ng/packages</loc>
    <image:image>
      <image:loc>https://velora-site.com.ng/velora-platinum.jpeg</image:loc>
      <image:title>Velora Platinum — ₦9,000 One-Time Fee, ₦8,000 Cashback</image:title>
      <image:caption>Velora Platinum plan — one-time ₦9,000 registration, ₦8,000 instant cashback, all 8 income streams</image:caption>
    </image:image>
    <image:image>
      <image:loc>https://velora-site.com.ng/velora-gold.jpeg</image:loc>
      <image:title>Velora Gold — ₦14,500 One-Time Fee, ₦12,000 Cashback</image:title>
      <image:caption>Velora Gold plan — one-time ₦14,500 registration, ₦12,000 instant cashback, highest earning rates</image:caption>
    </image:image>
  </url>

</urlset>`;

const ROBOTS_TXT = `User-agent: *
Allow: /
Allow: /register
Allow: /packages
Allow: /login
Allow: /sitemap.xml
Allow: /sitemap-pages.xml
Allow: /sitemap-images.xml

Disallow: /admin
Disallow: /admin/
Disallow: /dashboard
Disallow: /dashboard/
Disallow: /payment-callback
Disallow: /payment-pending
Disallow: /thank-you
Disallow: /my-keys
Disallow: /coupons
Disallow: /coming-soon
Disallow: /api/
Disallow: /*?q=*

Crawl-delay: 2

Sitemap: https://velora-site.com.ng/sitemap.xml
Sitemap: https://velora-site.com.ng/sitemap-pages.xml
Sitemap: https://velora-site.com.ng/sitemap-images.xml

User-agent: Googlebot
Allow: /
Crawl-delay: 0

User-agent: Googlebot-Image
Allow: /velora-logo.jpeg
Allow: /velora-hero.jpeg
Allow: /velora-platinum.jpeg
Allow: /velora-gold.jpeg
Allow: /opengraph.jpg

User-agent: Bingbot
Allow: /
Crawl-delay: 1

User-agent: facebookexternalhit
Allow: /

User-agent: Twitterbot
Allow: /

User-agent: WhatsApp
Allow: /
`;

function sendXml(req: any, res: any, content: string) {
  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=86400");
  res.end(content);
}

function sendTxt(req: any, res: any, content: string) {
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=86400");
  res.end(content);
}

app.get("/sitemap.xml", (req, res) => sendXml(req, res, SITEMAP_INDEX));

app.get("/sitemap-pages.xml", (req, res) => sendXml(req, res, SITEMAP_PAGES));

app.get("/sitemap-images.xml", (req, res) => sendXml(req, res, SITEMAP_IMAGES));

app.get("/robots.txt", (req, res) => sendTxt(req, res, ROBOTS_TXT));

app.get("/api", (_req, res) => {
  res.json({ status: "ok", service: "Velora API" });
});

app.use("/api", router);

export default app;
