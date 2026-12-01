import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useLanguage, stripLang, localizePath } from "../i18n/LanguageContext";
import { SEO } from "../seo";

const SITE_URL = "https://laneuron.org";
const OG_IMAGE = `${SITE_URL}/logo.png`;

function setMeta(attr, key, content) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function setLink(selector, attrs) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement("link");
    document.head.appendChild(el);
  }
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
}

export function Seo() {
  const { pathname } = useLocation();
  const { language } = useLanguage();

  useEffect(() => {
    const base = stripLang(pathname);
    const path = base.length > 1 ? base.replace(/\/$/, "") : "/";
    const page = SEO[path] || SEO["/"];
    const text = page[language] || page.en;

    const canonicalPath = page.canonical || path;
    const enUrl = SITE_URL + canonicalPath;
    const plUrl = SITE_URL + localizePath(canonicalPath, "pl");
    const url = language === "pl" ? plUrl : enUrl;

    document.title = text.title;
    setMeta("name", "description", text.description);
    setMeta("name", "robots", page.noindex ? "noindex, follow" : "index, follow");
    setLink('link[rel="canonical"]', { rel: "canonical", href: url });
    setLink('link[rel="alternate"][hreflang="en"]', { rel: "alternate", hreflang: "en", href: enUrl });
    setLink('link[rel="alternate"][hreflang="pl"]', { rel: "alternate", hreflang: "pl", href: plUrl });
    setLink('link[rel="alternate"][hreflang="x-default"]', { rel: "alternate", hreflang: "x-default", href: enUrl });

    setMeta("property", "og:type", "website");
    setMeta("property", "og:site_name", "La Neuron – STEAM Academy");
    setMeta("property", "og:title", text.title);
    setMeta("property", "og:description", text.description);
    setMeta("property", "og:url", url);
    setMeta("property", "og:image", OG_IMAGE);
    setMeta("property", "og:locale", language === "pl" ? "pl_PL" : "en_GB");
    setMeta("name", "twitter:card", "summary_large_image");
  }, [pathname, language]);

  return null;
}