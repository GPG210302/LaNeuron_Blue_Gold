import React, { createContext, useCallback, useContext, useEffect, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { en } from "./en";
import { pl } from "./pl";

const LanguageContext = createContext();
const translations = { en, pl };

function getNestedValue(obj, path) {
  return path.split(".").reduce((acc, key) => acc?.[key], obj);
}

// "/pl/about" -> "/about"   and   "/pl" -> "/"
export function stripLang(pathname) {
  if (pathname === "/pl" || pathname === "/pl/") return "/";
  if (pathname.startsWith("/pl/")) return pathname.slice(3);
  return pathname;
}

// ("/about", "pl") -> "/pl/about"   ("/register?x=1", "pl") -> "/pl/register?x=1"
export function localizePath(to, language) {
  if (language !== "pl" || typeof to !== "string" || !to.startsWith("/")) return to;
  if (to === "/pl" || to.startsWith("/pl/") || to.startsWith("/pl?")) return to;
  if (to === "/") return "/pl";
  if (to.startsWith("/?") || to.startsWith("/#")) return "/pl" + to.slice(1);
  return "/pl" + to;
}

export function LanguageProvider({ children }) {
  const { pathname, search, hash } = useLocation();
  const navigate = useNavigate();

  // The address decides the language: /pl/... = Polish, everything else = English
  const language = pathname === "/pl" || pathname.startsWith("/pl/") ? "pl" : "en";

  // Switching language = going to the same page in the other language
  const setLanguage = useCallback(
    (lang) => {
      const target = localizePath(stripLang(pathname), lang);
      if (target !== pathname) navigate(target + search + hash);
    },
    [pathname, search, hash, navigate]
  );

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const value = useMemo(() => {
    const t = (key) => {
      const translated = getNestedValue(translations[language], key);
      return translated ?? key;
    };
    return { language, setLanguage, t };
  }, [language, setLanguage]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used inside LanguageProvider");
  }
  return context;
}