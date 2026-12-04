// Runs after prerender-head.mjs. Opens every page file in a headless Chrome,
// lets React build the page (with animations switched off), and saves the
// finished page body into the same file. Crawlers that don't run JavaScript
// (Bing, AI search, link previews) then see the full text.
// Visitors with JavaScript still get the normal React page.
// If Chrome can't start, it prints a warning and leaves the files unchanged.
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const BUILD = path.join(here, "..", "build");
const PORT = 4789;
const ORIGIN = `http://localhost:${PORT}`;
const MARK = "data-prerendered";

// Hides the snapshot for JS visitors until React takes over (no flash).
const HEAD_SNIPPET =
  `<style>html.js #root[${MARK}]{visibility:hidden}</style>` +
  `<script>document.documentElement.classList.add("js")</script>`;

const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "application/javascript", ".css": "text/css",
  ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".svg": "image/svg+xml",
  ".json": "application/json", ".woff2": "font/woff2", ".ico": "image/x-icon",
  ".txt": "text/plain", ".xml": "application/xml", ".vcf": "text/vcard",
};

// All page files except 404.html
function listPages(dir, base = "") {
  let out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const rel = path.join(base, e.name);
    if (e.isDirectory()) {
      if (e.name === "pl") out = out.concat(listPages(path.join(dir, e.name), rel));
    } else if (e.name.endsWith(".html") && rel !== "404.html") out.push(rel);
  }
  return out;
}
const fileToUrl = (f) => (f === "index.html" ? "/" : "/" + f.replace(/\.html$/, ""));

// Tiny local server that maps /about -> about.html, like Cloudflare does
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, ORIGIN).pathname);
  const tries = p === "/" ? ["index.html"] : [p.slice(1), p.slice(1) + ".html"];
  for (const t of tries) {
    const full = path.join(BUILD, t);
    if (full.startsWith(BUILD) && fs.existsSync(full) && fs.statSync(full).isFile()) {
      res.writeHead(200, { "Content-Type": TYPES[path.extname(full)] || "application/octet-stream" });
      return fs.createReadStream(full).pipe(res);
    }
  }
  res.writeHead(404); res.end();
});

async function main() {
  let puppeteer;
  try {
    puppeteer = (await import("puppeteer")).default;
  } catch {
    console.warn("Prerender: puppeteer not installed – skipped (site still works).");
    return;
  }

  await new Promise((r) => server.listen(PORT, r));
    // On the Mac: puppeteer's normal Chrome.
  // On Cloudflare's Linux build server: a self-contained Chrome that brings
  // its own system libraries (the normal one fails with "libatk… missing").
  let launchOptions = { headless: true, args: ["--no-sandbox", "--disable-setuid-sandbox"] };
  if (process.platform === "linux") {
    try {
      const chromium = (await import("@sparticuz/chromium")).default;
      launchOptions = {
        headless: true,
        args: chromium.args,
        executablePath: await chromium.executablePath(),
      };
      console.log("Prerender: using @sparticuz/chromium on Linux");
    } catch (e) {
      console.warn("Prerender: @sparticuz/chromium not available – trying normal Chrome. " + e.message);
    }
  }

  let browser;
  try {
    browser = await puppeteer.launch(launchOptions);
  } catch (e) {
    console.warn("Prerender: Chrome could not start – skipped (site still works).\n  " + e.message);
    server.close();
    return;
  }

  const pages = listPages(BUILD);
  let done = 0;
  for (const file of pages) {
    const full = path.join(BUILD, file);
    const html = fs.readFileSync(full, "utf8");
    if (html.includes(MARK)) continue; // already done
    const url = ORIGIN + fileToUrl(file);
    const page = await browser.newPage();
    try {
      await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
      await page.setViewport({ width: 1280, height: 900 });
      await page.setRequestInterception(true);
      // Only load our own files: no Google Ads/Analytics hits from the build server
      page.on("request", (r) => (r.url().startsWith(ORIGIN) || r.url().startsWith("data:") ? r.continue() : r.abort()));
      await page.goto(url, { waitUntil: "networkidle0", timeout: 60000 });
      await page.waitForSelector("#root > *", { timeout: 20000 });
      // Scroll down the page so every "reveal on scroll" section shows
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 600) {
          window.scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 120));
        }
        window.scrollTo(0, 0);
      });
      await new Promise((r) => setTimeout(r, 1500));
      const body = await page.$eval("#root", (el) => el.innerHTML);
      if (body.length < 500) throw new Error("page looked empty");

      // FAQ pages: build FAQPage structured data from the questions on the page
      const faqs = await page.$$eval('[data-testid^="faq-item-"]', (items) =>
        items
          .map((it) => ({
            q: it.querySelector('[data-testid^="faq-toggle-"]')?.textContent.trim(),
            a: it.querySelector('[id^="faq-answer-"]')?.textContent.trim(),
          }))
          .filter((x) => x.q && x.a)
      );
      const faqLd = faqs.length
        ? `<script type="application/ld+json">${JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqs.map((f) => ({
              "@type": "Question",
              name: f.q,
              acceptedAnswer: { "@type": "Answer", text: f.a },
            })),
          }).replace(/</g, "\\u003c")}</script>`
        : "";

      const out = html
        .replace('<div id="root"></div>', `<div id="root" ${MARK}>${body}</div>`)
        .replace("</head>", HEAD_SNIPPET + faqLd + "</head>");
      fs.writeFileSync(full, out);
      done++;
    } catch (e) {
      console.warn(`Prerender: skipped ${fileToUrl(file)} – ${e.message}`);
    } finally {
      await page.close();
    }
  }
  await browser.close();
  server.close();
  console.log(`Prerender: wrote full content into ${done} of ${pages.length} pages`);
}

main().catch((e) => {
  console.warn("Prerender: unexpected problem – skipped (site still works).\n  " + e.message);
  server.close();
});