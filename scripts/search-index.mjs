import { readFile, writeFile } from "node:fs/promises";

const output = new URL("../dist/", import.meta.url);
const requested = process.env.WRITEWISE_PUBLIC_URL;
const preview = process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production";
if (!requested || preview) {
  await writeFile(new URL("robots.txt", output), "User-agent: *\nAllow: /\n");
} else {
  const site = new URL(requested);
  if (site.protocol !== "https:" || site.username || site.password || site.pathname !== "/" || site.search || site.hash) {
    throw new Error("WRITEWISE_PUBLIC_URL must be an HTTPS homepage URL.");
  }
  const homepage = site.origin.replaceAll("&", "&amp;").replaceAll('"', "&quot;") + "/";
  const index = new URL("index.html", output);
  const html = await readFile(index, "utf8");
  await writeFile(index, html.replace('<meta name="robots" content="noindex, nofollow" />',
    '<meta name="robots" content="index, follow" />\n    <link rel="canonical" href="' + homepage + '" />\n    <meta property="og:url" content="' + homepage + '" />'));
  await writeFile(new URL("robots.txt", output), "User-agent: *\nAllow: /\nSitemap: " + site.origin + "/sitemap.xml\n");
  await writeFile(new URL("sitemap.xml", output), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>' + homepage + '</loc></url></urlset>\n');
}
