// After "craco build": writes one HTML file per page (about.html, faq.html, ...)
// with that page's <title>, description, canonical, robots and social tags,
// so Google, Bing, Facebook and LinkedIn see them without running JavaScript.
// Also writes 404.html for addresses that don't exist.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const BUILD = path.join(here, "..", "build");
const SITE_URL = "https://laneuron.org";
const OG_IMAGE = `${SITE_URL}/logo.png`;

// Read the page list from src/seo.js — the same file the app uses.
// (Keep the line "export const SEO = {" in that file exactly as it is.)
const seoSource = fs.readFileSync(path.join(here, "..", "src", "seo.js"), "utf8");
const SEO = new Function(seoSource.replace("export const SEO =", "return"))();

const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const shell = fs.readFileSync(path.join(BUILD, "index.html"), "utf8");

function headTags({ title, description, url, noindex }) {
  return [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}">`,
    `<meta name="robots" content="${noindex ? "noindex, follow" : "index, follow"}">`,
    url ? `<link rel="canonical" href="${url}">` : "",
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="${esc("La Neuron – STEAM Academy")}">`,
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${esc(description)}">`,
    url ? `<meta property="og:url" content="${url}">` : "",
    `<meta property="og:image" content="${OG_IMAGE}">`,
    `<meta property="og:locale" content="en_GB">`,
    `<meta name="twitter:card" content="summary_large_image">`,
  ].join("");
}

function makePage(tags) {
  return shell
    .replace(/<title>[\s\S]*?<\/title>/, "")
    .replace(/<meta name="description"[^>]*>/, "")
    .replace("</head>", tags + "</head>");
}

// 1) 404 page (built from the untouched shell)
fs.writeFileSync(
  path.join(BUILD, "404.html"),
  makePage(headTags({
    title: "Page not found | La Neuron",
    description: "This page doesn't exist. Visit laneuron.org for STEAM workshops for children in Kraków.",
    noindex: true,
  }))
);

// 2) One file per page listed in seo.js
let count = 0;
for (const [route, page] of Object.entries(SEO)) {
  const url = SITE_URL + (page.canonical || route);
  const file = route === "/" ? "index.html" : `${route.slice(1)}.html`;
  fs.writeFileSync(path.join(BUILD, file), makePage(headTags({ ...page.en, url, noindex: page.noindex })));
  count++;
}
console.log(`SEO: wrote ${count} page files + 404.html`);