import { Link } from "@/i18n/router";
import { Phone, Mail, MapPin, Facebook, Instagram, Linkedin } from "lucide-react";
import { SITE } from "../../data";
import { useData } from "../../i18n/useData";
import { useLanguage, stripLang, localizePath } from "../../i18n/LanguageContext";
import { Link as PlainLink, useLocation } from "react-router-dom";
import logo from "../../assets/logo-header.webp";

export const Footer = () => {
  const data = useData();
  const { language, t } = useLanguage();
  const isPolish = language === "pl";

  const nav = t("nav") || {};
  const footer = data?.footer || {};
  const basePath = stripLang(useLocation().pathname);
  const L = (en, pl) => (isPolish ? pl : en);

  const footerLinks = [
    { label: nav.home || L("Home", "Strona główna"), path: "/" },
    { label: nav.about || L("About", "O nas"), path: "/about" },
    { label: L("All workshops", "Wszystkie warsztaty"), path: "/programmes" },
    { label: L("Cyclic STEAM Workshops", "Cykliczne warsztaty STEAM"), path: "/cyclic-steam-workshops" },
    { label: L("Thematic Workshops", "Warsztaty tematyczne"), path: "/thematic-workshops" },
    { label: L("Young Scientist Research Workshop", "Warsztat badawczy Młody Naukowiec"), path: "/research-workshop" },
    { label: L("School & College Collaboration", "Współpraca ze szkołami"), path: "/school-college-collaboration" },
    { label: L("What is STEAM?", "Czym jest STEAM?"), path: "/what-is-steam" },
    { label: L("Why STEAM matters", "Dlaczego STEAM?"), path: "/why-steam" },
    { label: L("FAQ for parents", "Pytania rodziców (FAQ)"), path: "/faq" },
    { label: nav.gallery || L("Gallery", "Galeria"), path: "/gallery" },
    { label: nav.documents || L("Documents", "Dokumenty"), path: "/documents" },
    { label: nav.connect || L("Connect", "Kontakt"), path: "/connect" },
  ];

  return (
    <footer className="relative z-10 bg-[#0F172A] text-white pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="grid md:grid-cols-4 gap-10">
          <div className="md:col-span-2">
            <div className="inline-flex bg-white rounded-2xl p-3 border-2 border-white/15">
              <img src={logo} alt="La Neuron – STEAM Academy" className="h-16 w-auto" loading="lazy" decoding="async" />
            </div>

            <p className="mt-4 text-white/60 max-w-md leading-relaxed">
              {footer.description}
            </p>

            <div className="mt-5 flex gap-3">
              <a
                href={SITE.social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="grid place-items-center w-10 h-10 rounded-xl bg-white/10 hover:bg-[#1B2A63] transition-colors"
              >
                <Facebook size={18} />
              </a>

              <a
                href={SITE.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="grid place-items-center w-10 h-10 rounded-xl bg-white/10 hover:bg-[#E0B33C] transition-colors"
              >
                <Instagram size={18} />
              </a>

              <a
                href={SITE.social.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="grid place-items-center w-10 h-10 rounded-xl bg-white/10 hover:bg-[#1B2A63] transition-colors"
              >
                <Linkedin size={18} />
              </a>
            </div>

            {/* Quick connect */}
            <div className="mt-5 flex flex-wrap gap-3">
              <a
                href="https://g.page/r/CYwos_0CjH9iEBM/review"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-[#0F172A] transition hover:-translate-y-0.5"
              >
                <img src="/brand/google-64.png" alt="" aria-hidden="true" className="h-4 w-4 object-contain" loading="lazy" decoding="async" />
                {isPolish ? "Oceń nas w Google" : "Review us on Google"}
              </a>

              <a
                href="https://wa.me/message/UOGCXAUNI63MC1"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-white/20"
              >
                <img src="/brand/whatsapp.svg" alt="" aria-hidden="true" className="h-4 w-4 object-contain" loading="lazy" decoding="async" />
                {isPolish ? "Napisz na WhatsApp" : "WhatsApp us"}
              </a>

              <Link
                to="/connect"
                className="inline-flex items-center gap-2 rounded-full border border-[#E0B33C]/60 px-4 py-2 text-sm font-bold text-[#E0B33C] transition hover:-translate-y-0.5 hover:bg-[#E0B33C] hover:text-[#0F172A]"
              >
                {isPolish ? "Wszystkie kontakty" : "All ways to connect"} →
              </Link>
            </div>
          </div>

          <div>
            <h4 className="font-display font-extrabold mb-4 text-[#F5A623]">
              {footer.exploreTitle || "Explore"}
            </h4>

            <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 gap-y-2 gap-x-6">
              {footerLinks.map((item) => (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className="text-white/60 hover:text-white transition-colors text-sm"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-display font-extrabold mb-4 text-[#F5A623]">
              {footer.contactTitle || "Contact"}
            </h4>

            <ul className="space-y-3 text-sm text-white/70">
              <li className="flex items-center gap-2">
                <MapPin size={16} className="text-[#E0B33C]" />
                {SITE.venue}
              </li>

              <li>
                <a href={`tel:${SITE.phone}`} className="flex items-center gap-2 hover:text-white">
                  <Phone size={16} className="text-[#10B981]" />
                  {SITE.phone}
                </a>
              </li>

              <li>
                <a
                  href={`mailto:${SITE.email}`}
                  className="flex items-center gap-2 hover:text-white break-all"
                >
                  <Mail size={16} className="text-[#FBBF24]" />
                  {SITE.email}
                </a>
              </li>
            </ul>

            <Link
              to="/register"
              className="ln-btn ln-btn-primary mt-5 !px-5 !py-2.5 !text-sm"
            >
              {footer.enquireBtn || "Enquire Now"}
            </Link>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap gap-2 justify-center">
          {(footer.facts || []).map((f) => (
            <span
              key={f}
              className="text-xs font-bold px-3 py-1.5 rounded-full bg-white/10 text-white/80"
            >
              {f}
            </span>
          ))}
        </div>

        <div className="mt-8 pt-6 border-t border-white/10 flex flex-col md:flex-row items-center md:items-center justify-between gap-3 text-center md:text-left">
          <p className="text-xs text-white/50">
            © 2026 {SITE.brand}. {footer.copyright}
          </p>

          <p className="text-xs text-white/60 flex items-center gap-2">
            <PlainLink
              to={localizePath(basePath, "en")}
              hrefLang="en"
              lang="en"
              className={isPolish ? "hover:text-white" : "text-white font-bold"}
            >
              🇬🇧 English
            </PlainLink>
            <span aria-hidden="true">·</span>
            <PlainLink
              to={localizePath(basePath, "pl")}
              hrefLang="pl"
              lang="pl"
              className={isPolish ? "text-white font-bold" : "hover:text-white"}
            >
              🇵🇱 Polski
            </PlainLink>
          </p>

          <p className="text-xs text-white/45 md:text-right">
            Website crafted by{" "}
            <span className="text-white/70 font-medium">G3 Creative Labs</span>
            {" "}· Ghavish V G ·{" "}
            <a
              href="tel:+48579156009"
              className="text-white/70 hover:text-[#E0B33C] transition-colors"
            >
              +48 579 156 009
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
};
