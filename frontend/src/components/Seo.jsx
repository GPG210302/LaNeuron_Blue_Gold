import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useLanguage } from "../i18n/LanguageContext";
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

function setLink(rel, href) {
  let el = document.head.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", rel);
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

export function Seo() {
  const { pathname } = useLocation();
  const { language } = useLanguage();

  useEffect(() => {
    const path = pathname.length > 1 ? pathname.replace(/\/$/, "") : "/";
    const page = SEO[path] || SEO["/"];
    const text = page[language] || page.en;
    const url = SITE_URL + (page.canonical || path);

    document.title = text.title;
    setMeta("name", "description", text.description);
    setMeta("name", "robots", page.noindex ? "noindex, follow" : "index, follow");
    setLink("canonical", url);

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