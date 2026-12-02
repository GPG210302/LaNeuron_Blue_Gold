import { useState } from "react";
import { motion } from "framer-motion";
import { Plus } from "lucide-react";
import { useLocation } from "react-router-dom";
import { Reveal, SectionHeading } from "../Reveal";
import { useData } from "../../i18n/useData";

const HEADINGS = {
  en: { overline: "Good to know", title: "Frequently Asked Questions" },
  pl: { overline: "Warto wiedzieć", title: "Najczęściej zadawane pytania" },
};

export const Faq = () => {
  const [open, setOpen] = useState(0);
  const { faq } = useData();
  const { pathname } = useLocation();
  const h = pathname === "/pl" || pathname.startsWith("/pl/") ? HEADINGS.pl : HEADINGS.en;

  return (
    <section id="faq" className="py-20 lg:py-28 pt-28 sm:pt-32 ln-grid-bg">
      <div className="max-w-3xl mx-auto px-6 lg:px-8">
        <Reveal>
          <SectionHeading as="h1" overline={h.overline} title={h.title} />
        </Reveal>

        <div className="mt-12 space-y-3">
          {faq.map((f, i) => {
            const isOpen = open === i;
            return (
              <Reveal key={f.q} delay={i * 0.03}>
                <div className="ln-card overflow-hidden" data-testid={`faq-item-${i}`}>
                  <h2 className="m-0">
                    <button
                      onClick={() => setOpen(isOpen ? -1 : i)}
                      aria-expanded={isOpen}
                      aria-controls={`faq-answer-${i}`}
                      className="w-full flex items-center justify-between gap-4 text-left px-6 py-5"
                      data-testid={`faq-toggle-${i}`}
                    >
                      <span className="font-display font-extrabold text-lg">{f.q}</span>
                      <motion.span animate={{ rotate: isOpen ? 45 : 0 }} className="shrink-0 grid place-items-center w-8 h-8 rounded-lg bg-[#E7EBF7] text-[#1B2A63] border-2 border-[#1B2A63]">
                        <Plus size={18} />
                      </motion.span>
                    </button>
                  </h2>
                  {/* Answer is ALWAYS in the page (so Google can read it); only its height animates. */}
                  <motion.div
                    id={`faq-answer-${i}`}
                    role="region"
                    initial={false}
                    animate={{ height: isOpen ? "auto" : 0, opacity: isOpen ? 1 : 0 }}
                    transition={{ duration: 0.3 }}
                    style={{ overflow: "hidden" }}
                  >
                    <p className="px-6 pb-5 text-[#475569] leading-relaxed">{f.a}</p>
                  </motion.div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
};