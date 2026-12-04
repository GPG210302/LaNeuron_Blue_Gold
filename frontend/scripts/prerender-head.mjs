// After "craco build": writes one HTML file per page and language
// (about.html, pl/about.html, ...) with that page's <html lang>, <title>,
// description, canonical, hreflang, robots and social tags, so Google, Bing,
// Facebook and LinkedIn see them without running JavaScript.
// Also writes 404.html for addresses that don't exist.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const BUILD = path.join(here, "..", "build");
const SITE_URL = "https://laneuron.org";
const OG_IMAGE = `${SITE_URL}/og-image.jpg`;

// Read the page list from src/seo.js — the same file the app uses.
// (Keep the line "export const SEO = {" in that file exactly as it is.)
const seoSource = fs.readFileSync(path.join(here, "..", "src", "seo.js"), "utf8");
const SEO = new Function(seoSource.replace("export const SEO =", "return"))();

const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const localize = (p, lang) => (lang === "pl" ? (p === "/" ? "/pl" : "/pl" + p) : p);

const shell = fs.readFileSync(path.join(BUILD, "index.html"), "utf8");

function headTags({ title, description, url, enUrl, plUrl, noindex, lang }) {
  return [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}">`,
    `<meta name="robots" content="${noindex ? "noindex, follow" : "index, follow"}">`,
    url ? `<link rel="canonical" href="${url}">` : "",
    enUrl ? `<link rel="alternate" hreflang="en" href="${enUrl}">` : "",
    plUrl ? `<link rel="alternate" hreflang="pl" href="${plUrl}">` : "",
    enUrl ? `<link rel="alternate" hreflang="x-default" href="${enUrl}">` : "",
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="${esc("La Neuron – STEAM Academy")}">`,
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${esc(description)}">`,
    url ? `<meta property="og:url" content="${url}">` : "",
    `<meta property="og:image" content="${OG_IMAGE}">`,
    `<meta property="og:image:width" content="1200">`,
    `<meta property="og:image:height" content="630">`,
    `<meta property="og:locale" content="${lang === "pl" ? "pl_PL" : "en_GB"}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
  ].join("");
}

function makePage(tags, lang) {
  return shell
    .replace('<html lang="en">', `<html lang="${lang}">`)
    .replace(/<title>[\s\S]*?<\/title>/, "")
    .replace(/<meta name="description"[^>]*>/, "")
    .replace("</head>", tags + "</head>");
}

// 1) 404 page (built from the untouched shell)
fs.writeFileSync(
  path.join(BUILD, "404.html"),
  makePage(
    headTags({
      title: "Page not found | La Neuron",
      description: "This page doesn't exist. Visit laneuron.org for STEAM workshops for children in Kraków.",
      noindex: true,
      lang: "en",
    }),
    "en"
  )
);

// 2) One file per page per language
let count = 0;
for (const [route, page] of Object.entries(SEO)) {
  for (const lang of ["en", "pl"]) {
    const canonicalPath = page.canonical || route;
    const enUrl = SITE_URL + canonicalPath;
    const plUrl = SITE_URL + localize(canonicalPath, "pl");
    const url = lang === "pl" ? plUrl : enUrl;
    const text = page[lang] || page.en;

    const urlPath = localize(route, lang); // "/", "/about", "/pl", "/pl/about"
    const file = urlPath === "/" ? "index.html" : `${urlPath.slice(1)}.html`;
    const out = path.join(BUILD, file);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(
      out,
      makePage(headTags({ ...text, url, enUrl, plUrl, noindex: page.noindex, lang }), lang)
    );
    count++;
  }
}
console.log(`SEO: wrote ${count} page files + 404.html`);