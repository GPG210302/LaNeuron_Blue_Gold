// La Neuron – pricing page (hidden).
// Address: /pricingtempgg (and /pl/pricingtempgg). Not linked from the menu,
// footer or sitemap, and marked "noindex" in src/seo.js.
//
// WHERE THE PRICES COME FROM
// The page reads the "Prices" sheet of the Excel file in DETAIL_FILE
// (frontend/public/files/la-neuron-pricing-details-gg.xlsx).
// To change a price: edit that Excel file, save it in the same place,
// push to GitHub. The page updates after Cloudflare deploys.
// If the file is missing or can't be read, the page shows the backup
// prices in the PRICING list below instead.
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users,
  School,
  CalendarDays,
  PartyPopper,
  Sun,
  Sparkles,
  Gift,
  MessageCircle,
  Check,
  FileSpreadsheet,
  Plus,
  Clock,
} from "lucide-react";

import { Link } from "@/i18n/router";
import { Reveal, SectionHeading } from "@/components/Reveal";

// Price list (Excel) in /public/files/: the page reads it and offers it as a download.
const DETAIL_FILE = "/files/la-neuron-pricing-details-gg.xlsx";
const SHEET_NAME = "Prices";

// Icon for each card, chosen from words in the card's title
function pickIcon(title) {
  const t = title.toLowerCase();
  if (t.includes("monthly")) return Sparkles;
  if (t.includes("demo")) return Gift;
  if (t.includes("birthday") || t.includes("festival") || t.includes("celebration")) return PartyPopper;
  if (t.includes("daily class")) return Clock;
  if (t.includes("weekly")) return School;
  if (t.includes("whole-day") || t.includes("full day") || t.includes("camp")) return Sun;
  return CalendarDays;
}

const fmtPrice = (v, suffix) => {
  if (v === undefined || v === null || v === "") return "";
  const n = typeof v === "number" ? v : Number(String(v).replace(/[^0-9.,]/g, "").replace(",", "."));
  const txt = Number.isFinite(n) && String(v).trim() !== "" ? `${Math.round(n)} zł` : String(v);
  return suffix ? `${txt} ${suffix}` : txt;
};

// Turns the rows of the "Prices" sheet into the same shape as PRICING
function rowsToPricing(rows) {
  const out = { families: [], schools: [] };
  const cards = {};
  const get = (r, name) => {
    const key = Object.keys(r).find((k) => k.trim().toLowerCase() === name);
    return key ? r[key] : "";
  };
  for (const r of rows) {
    const aud = String(get(r, "audience")).trim().toLowerCase();
    const list = aud.startsWith("school") ? "schools" : aud.startsWith("famil") ? "families" : null;
    const title = String(get(r, "card")).trim();
    const label = String(get(r, "row")).trim();
    if (!list || !title || !label) continue;
    const id = `${list}-${title}`;
    if (!cards[id]) {
      cards[id] = {
        id,
        icon: pickIcon(title),
        title,
        tagline: String(get(r, "card description") || ""),
        popular: String(get(r, "most popular")).trim().toLowerCase() === "yes",
        unit: String(get(r, "price unit") || ""),
        columns: String(get(r, "column headings") || "").split("|").map((c) => c.trim()).filter(Boolean),
        points: String(get(r, "card notes") || "").split("|").map((c) => c.trim()).filter(Boolean),
        groups: [],
        nums: [],
      };
      out[list].push(cards[id]);
    }
    const card = cards[id];
    const suffix = String(get(r, "price suffix") || "").trim();
    const prices = ["price 1", "price 2", "price 3"].map((k) => get(r, k)).filter((v) => v !== "" && v !== undefined);
    prices.forEach((v) => {
      const n = Number(v);
      if (Number.isFinite(n)) card.nums.push(n);
    });
    const groupName = String(get(r, "group") || "").trim();
    let g = card.groups[card.groups.length - 1];
    if (!g || g.label !== groupName) {
      g = { label: groupName, rows: [] };
      card.groups.push(g);
    }
    g.rows.push([label, ...prices.map((v) => fmtPrice(v, suffix))]);
  }
  for (const list of Object.values(out)) {
    for (const c of list) {
      c.from = c.nums.length ? `${Math.min(...c.nums)} zł` : "";
      if (c.groups.length === 1 && !c.groups[0].label) {
        c.rows = c.groups[0].rows;
        delete c.groups;
      }
      if (!c.columns.length) c.columns = ["Option", "Price"];
      delete c.nums;
    }
  }
  return out.families.length || out.schools.length ? out : null;
}

const PRICING = {
  families: [
    {
      id: "single",
      icon: CalendarDays,
      title: "Single workshop",
      tagline: "Try a session or join when it suits you.",
      from: "50 zł",
      unit: "per child",
      columns: ["Session", "Price per child"],
      rows: [
        ["1 hour", "50 zł"],
        ["1.5 hours", "75 zł"],
      ],
      points: ["Pay per visit", "All materials included"],
    },
    {
      id: "monthly",
      icon: Sparkles,
      popular: true,
      title: "Monthly pass",
      tagline: "One class every week, the best value for regular learners.",
      from: "190 zł",
      unit: "per month",
      columns: ["Weekly class", "Price per month"],
      rows: [
        ["1 hour a week", "190 zł"],
        ["1.5 hours a week", "285 zł"],
      ],
      points: [
        "Same price every month, whether it has 4 or 5 weeks",
        "Certificate and small prize at the end of each 15-week module",
        "Sibling and referral discount available",
      ],
    },
    {
      id: "demo",
      icon: Gift,
      title: "Demo class",
      tagline: "See how we teach before you decide.",
      from: "30 zł",
      unit: "per child",
      columns: ["Session", "Price per child"],
      rows: [
        ["1 hour", "30 zł"],
        ["1.5 hours", "45 zł"],
      ],
      points: ["Taken off your first month if your child joins"],
    },
    {
      id: "birthday",
      icon: PartyPopper,
      title: "Birthdays & celebrations",
      tagline: "A hands-on science party for birthdays, holidays, get-togethers and achievements.",
      from: "70 zł",
      unit: "per child",
      columns: ["Session", "Up to 10 children", "11–20 children"],
      groups: [
        {
          label: "Weekdays",
          rows: [
            ["1.5 hours", "80 zł", "70 zł"],
            ["2 hours", "110 zł", "95 zł"],
            ["3 hours", "165 zł", "140 zł"],
          ],
        },
        {
          label: "Weekends & holidays",
          rows: [
            ["1.5 hours", "90 zł", "75 zł"],
            ["2 hours", "120 zł", "105 zł"],
            ["3 hours", "180 zł", "155 zł"],
          ],
        },
      ],
      points: [
        "Prices per child; minimum 10 children",
        "Every child takes home what they make",
        "More than 20 children? Ask us",
      ],
    },
    {
      id: "wholeday",
      icon: Sun,
      title: "Whole-day event",
      tagline: "A full day of experiments and building, 9:00–15:00.",
      from: "135 zł",
      unit: "per child",
      columns: ["Day", "Up to 10 children", "11–20 children"],
      rows: [
        ["Weekday", "155 zł", "135 zł"],
        ["Weekend or holiday", "170 zł", "145 zł"],
      ],
      points: [
        "Lunch break and two short breaks are not charged",
        "Minimum 10 children",
      ],
    },
  ],
  schools: [
    {
      id: "weekly",
      icon: School,
      popular: true,
      title: "Regular weekly workshop",
      tagline: "A weekly STEAM session at your school, all year round.",
      from: "35 zł",
      unit: "per child, per session",
      columns: ["Session", "10 children or fewer", "11 children or more"],
      rows: [
        ["70 minutes", "40 zł", "35 zł"],
        ["105 minutes", "60 zł", "45 zł"],
      ],
      points: ["Invoiced to the school", "Lower rate for every child in larger groups"],
    },
    {
      id: "festival",
      icon: PartyPopper,
      title: "Festival & seasonal workshops",
      tagline: "Christmas, Halloween, Easter and seasonal themes.",
      from: "35 zł",
      unit: "per child",
      columns: ["Session", "Up to 20 children", "More than 20 children"],
      rows: [
        ["1 hour", "40 zł", "35 zł"],
        ["1.5 hours", "60 zł", "45 zł"],
        ["2 hours", "80 zł", "70 zł"],
        ["Full day, 9:00–15:00", "140 zł", "125 zł"],
      ],
      points: ["One-off sessions or a full themed day"],
    },
    {
      id: "campclass",
      icon: Clock,
      title: "Holiday camp – daily class",
      tagline: "A daily 1- or 2-hour STEAM class during school holidays.",
      from: "30 zł",
      unit: "per child, per day",
      columns: ["Class length", "Per day", "Mon–Fri week", "Mon–Sat week"],
      rows: [
        ["1 hour a day", "35 zł", "180 zł", "215 zł"],
        ["2 hours a day", "70 zł", "360 zł", "430 zł"],
      ],
      points: ["Prices per child, groups up to 20", "Lower rate for groups of more than 20"],
    },
    {
      id: "campday",
      icon: Sun,
      title: "Holiday camp – full days",
      tagline: "Full camp days, 9:00–15:00. Book single days or the whole week.",
      from: "115 zł",
      unit: "per child, per day",
      columns: ["Booking", "Up to 20 children", "More than 20 children"],
      rows: [
        ["1 to 4 days (per day)", "135 zł", "115 zł"],
        ["Full week (Mon–Fri or Mon–Sat)", "610 zł", "540 zł"],
      ],
      points: [
        "Lunch break and two short breaks are not charged",
        "One week price, whether the camp runs 5 or 6 days",
      ],
    },
    {
      id: "period",
      icon: CalendarDays,
      title: "Whole holiday period",
      tagline: "A daily class for the full winter or summer break.",
      from: "185 zł",
      unit: "per child, per week",
      columns: ["Daily class", "Up to 20 children", "More than 20 children"],
      rows: [
        ["1.5 hours a day", "210 zł / week", "185 zł / week"],
        ["2 hours a day", "280 zł / week", "245 zł / week"],
      ],
      points: ["Same weekly price for Mon–Fri or Mon–Sat", "Priced for the weeks you book"],
    },
    {
      id: "schooldemo",
      icon: Gift,
      title: "Demo session",
      tagline: "A 1-hour taster session for your pupils.",
      from: "20 zł",
      unit: "per child",
      columns: ["Session", "Price per child"],
      rows: [["1 hour", "20 zł"]],
      points: ["A simple way to see our approach before planning a term"],
    },
  ],
};

const INCLUDED = [
  "Taught in English, with Polish support when needed",
  "All materials and equipment included",
  "Children take home what they build",
  "Small groups led by a PhD scientist",
];

const FAQ = [
  {
    q: "Are there any discounts?",
    a: "Yes. Families with siblings get a discount, and when you refer a new family, both your family and theirs receive it. Discounts don't apply to demo classes.",
  },
  {
    q: "Why is the monthly pass the same every month?",
    a: "Some months have four weekly classes and some have five. We average this over the year, so you pay one simple amount every month.",
  },
  {
    q: "Do you charge for breaks on full days?",
    a: "No. Full days run from 9:00 to 15:00, and the lunch break and two short breaks are not charged.",
  },
  {
    q: "Can you prepare a custom offer?",
    a: "Of course. If your group size, dates or format don't match the options here, tell us what you need and we'll prepare a tailored price.",
  },
  {
    q: "What is included in the price?",
    a: "Teaching, all materials and equipment. Children take home most of the things they make.",
  },
];

function PriceTable({ columns, rows, groups }) {
  const renderRows = (list) =>
    list.map((r, i) => (
      <tr key={i} className="border-t border-[#E2E8F0]">
        {r.map((cell, j) => (
          <td
            key={j}
            className={`py-2.5 pr-3 ${
              j === 0 ? "text-[#475569]" : "font-display font-extrabold text-[#0F172A] whitespace-nowrap"
            }`}
          >
            {cell}
          </td>
        ))}
      </tr>
    ));

  return (
    <div className="mt-5 overflow-x-auto">
      <table className="w-full text-sm sm:text-base">
        <thead>
          <tr>
            {columns.map((c) => (
              <th
                key={c}
                className="pb-2 pr-3 text-left text-[11px] font-black uppercase tracking-[0.15em] text-[#1B2A63]"
              >
                {c}
              </th>
            ))}
          </tr>
        </thead>
        {groups ? (
          groups.map((g) => (
            <tbody key={g.label}>
              {g.label && (
                <tr>
                  <td colSpan={columns.length} className="pt-4 pb-1 text-xs font-mono font-bold text-[#B8860B]">
                    {g.label}
                  </td>
                </tr>
              )}
              {renderRows(g.rows)}
            </tbody>
          ))
        ) : (
          <tbody>{renderRows(rows)}</tbody>
        )}
      </table>
    </div>
  );
}

function PlanCard({ plan, index }) {
  const Icon = plan.icon;
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: index * 0.05 }}
      className="h-full"
    >
      <motion.article
        whileHover={{ y: -4 }}
        transition={{ duration: 0.2 }}
        className={`ln-card relative h-full flex flex-col p-6 sm:p-7 ${
          plan.popular ? "ring-2 ring-[#C9A227] ring-offset-2 ring-offset-transparent" : ""
        }`}
      >
        {plan.popular && (
          <span className="absolute -top-3 right-6 rounded-full border-2 border-[#1B2A63] bg-[#C9A227] px-3 py-1 text-[11px] font-black uppercase tracking-[0.15em] text-[#0F172A]">
            Most popular
          </span>
        )}

        <div className="flex items-start gap-4">
          <span className="shrink-0 grid place-items-center w-12 h-12 rounded-xl bg-[#E7EBF7] text-[#1B2A63] border-2 border-[#1B2A63]">
            <Icon size={22} />
          </span>
          <div>
            <h3 className="font-display text-2xl font-extrabold text-[#0F172A] leading-tight">{plan.title}</h3>
            <p className="mt-1 text-[#475569] leading-relaxed">{plan.tagline}</p>
          </div>
        </div>

        {plan.from && <div className="mt-5 flex items-baseline gap-2">
          <span className="text-sm font-mono font-bold text-[#475569]">from</span>
          <span className="font-display text-4xl font-extrabold text-[#1B2A63]">{plan.from}</span>
          <span className="text-sm text-[#475569]">{plan.unit}</span>
        </div>}

        <PriceTable columns={plan.columns} rows={plan.rows} groups={plan.groups} />

        <ul className="mt-5 space-y-2 flex-1">
          {plan.points.map((p) => (
            <li key={p} className="flex gap-2 text-sm text-[#475569] leading-relaxed">
              <Check size={16} className="mt-0.5 shrink-0 text-[#C9A227]" />
              <span>{p}</span>
            </li>
          ))}
        </ul>

        <div className="mt-6">
          <Link
            to="/register"
            className="ln-btn ln-btn-enquire ln-btn-no-glow !px-5 !py-3 !text-sm font-mono tracking-wide"
          >
            Enquire now
          </Link>
        </div>
      </motion.article>
    </motion.div>
  );
}

const PricingTemp = () => {
  const [audience, setAudience] = useState("families");
  const [open, setOpen] = useState(0);
  const [pricing, setPricing] = useState(PRICING);
  const [ready, setReady] = useState(false); // true once the Excel file is read (or has failed)

  // Read prices from the Excel file; keep the backup prices if anything fails
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(DETAIL_FILE, { cache: "no-cache" });
        if (!res.ok) throw new Error(`file not found (${res.status})`);
        const XLSX = await import("xlsx");
        const wb = XLSX.read(await res.arrayBuffer(), { type: "array" });
        const sheet = wb.Sheets[SHEET_NAME] || wb.Sheets[wb.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(sheet, { defval: "", range: 2 });
        const parsed = rowsToPricing(rows);
        if (parsed && !cancelled) setPricing(parsed);
      } catch (e) {
        console.warn("Pricing: using backup prices –", e.message);
      } finally {
        if (!cancelled) setReady(true);
      }
    })();
    // Never wait more than 4 seconds: show backup prices if Excel is slow
    const timer = setTimeout(() => setReady(true), 4000);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);

  const plans = pricing[audience]?.length ? pricing[audience] : PRICING[audience];

  const tabs = [
    { id: "families", label: "For families", icon: Users },
    { id: "schools", label: "For schools", icon: School },
  ];

  return (
    <main className="ln-grid-bg min-h-screen pt-28 sm:pt-32 pb-20 lg:pb-28">
      <div className="max-w-6xl mx-auto px-6 lg:px-8">
        {/* Hero – animates on page load (not on scroll), so it's never blank */}
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <div className="max-w-3xl">
            <span className="inline-flex items-center rounded-full border-2 border-[#1B2A63] bg-[#E7EBF7] px-4 py-2 text-xs font-black uppercase tracking-[0.25em] text-[#1B2A63]">
              Pricing
            </span>
            <h1 className="mt-6 font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-[0.95] text-[#0F172A]">
              Simple, transparent pricing
            </h1>
            <p className="mt-5 text-base sm:text-lg leading-relaxed text-[#475569]">
              Hands-on STEAM learning in English for children aged 3–14 in Kraków. Choose the option that fits your
              family or school. Every price includes teaching and all materials.
            </p>
          </div>
        </motion.div>

        {/* What's included */}
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}>
          <div className="mt-8 ln-card p-5 sm:p-6">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {INCLUDED.map((item) => (
                <div key={item} className="flex gap-2 text-sm font-medium text-[#0F172A]">
                  <Check size={18} className="shrink-0 text-[#C9A227]" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Audience switch */}
        <section className="pt-16">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}>
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div className="max-w-3xl">
                <span className="ln-overline inline-flex items-center gap-2">Choose your option</span>
                <h2 className="mt-3 text-4xl sm:text-5xl font-extrabold tracking-tight">Workshops &amp; prices</h2>
              </div>
              <div role="tablist" className="inline-flex rounded-full border-2 border-[#1B2A63] bg-white p-1">
                {tabs.map((t) => {
                  const Icon = t.icon;
                  const active = audience === t.id;
                  return (
                    <button
                      key={t.id}
                      role="tab"
                      aria-selected={active}
                      onClick={() => setAudience(t.id)}
                      className={`relative inline-flex items-center gap-2 rounded-full px-4 sm:px-5 py-2 text-sm font-mono font-bold transition ${
                        active ? "text-white" : "text-[#1B2A63]"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="pricing-tab"
                          className="absolute inset-0 rounded-full bg-[#1B2A63]"
                          transition={{ type: "spring", duration: 0.4 }}
                        />
                      )}
                      <Icon size={16} className="relative" />
                      <span className="relative">{t.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>

          {!ready && (
            <div className="mt-10 grid gap-6 md:grid-cols-2">
              {[0, 1].map((i) => (
                <div key={i} className="ln-card h-72 animate-pulse opacity-60" />
              ))}
            </div>
          )}
          {ready && (
          <AnimatePresence mode="wait">
            <motion.div
              key={audience}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="mt-10 grid gap-6 md:grid-cols-2"
            >
              {plans.map((plan, i) => (
                <PlanCard key={`${audience}-${plan.title}`} plan={plan} index={i} />
              ))}
            </motion.div>
          </AnimatePresence>
          )}
        </section>

        {/* Discounts + custom pricing */}
        <section className="pt-16 grid gap-6 md:grid-cols-2">
          <Reveal>
            <div className="ln-card h-full p-6 sm:p-7">
              <span className="grid place-items-center w-12 h-12 rounded-xl bg-[#E7EBF7] text-[#1B2A63] border-2 border-[#1B2A63]">
                <Gift size={22} />
              </span>
              <h2 className="mt-4 font-display text-2xl font-extrabold text-[#0F172A]">Sibling & referral discounts</h2>
              <p className="mt-2 text-[#475569] leading-relaxed">
                Bringing a brother or sister? Recommending us to friends? Siblings receive a discount, and when you
                refer a new family, both families benefit. Ask us for details when you enquire.
              </p>
            </div>
          </Reveal>
          <Reveal delay={0.05}>
            <div className="ln-card h-full p-6 sm:p-7 ring-2 ring-[#C9A227]">
              <span className="grid place-items-center w-12 h-12 rounded-xl bg-[#C9A227] text-[#0F172A] border-2 border-[#0F172A]">
                <MessageCircle size={22} />
              </span>
              <h2 className="mt-4 font-display text-2xl font-extrabold text-[#0F172A]">Need something different?</h2>
              <p className="mt-2 text-[#475569] leading-relaxed">
                Custom pricing is always possible. Different group size, dates, location or format? Tell us what you
                need and we'll prepare a tailored offer for your family, school or event.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  to="/register"
                  className="ln-btn ln-btn-enquire ln-btn-no-glow !px-5 !py-3 !text-sm font-mono tracking-wide"
                >
                  Request a custom quote
                </Link>
              </div>
            </div>
          </Reveal>
        </section>

        {/* FAQ */}
        <section className="pt-20">
          <div className="max-w-3xl">
            <Reveal>
              <SectionHeading overline="Good to know" title="Pricing questions" />
            </Reveal>
            <div className="mt-10 space-y-3">
              {FAQ.map((f, i) => {
                const isOpen = open === i;
                return (
                  <Reveal key={f.q} delay={i * 0.03}>
                    <div className="ln-card overflow-hidden">
                      <button
                        onClick={() => setOpen(isOpen ? -1 : i)}
                        className="w-full flex items-center justify-between gap-4 text-left px-6 py-5"
                      >
                        <span className="font-display font-extrabold text-lg text-[#0F172A]">{f.q}</span>
                        <motion.span
                          animate={{ rotate: isOpen ? 45 : 0 }}
                          className="shrink-0 grid place-items-center w-8 h-8 rounded-lg bg-[#E7EBF7] text-[#1B2A63] border-2 border-[#1B2A63]"
                        >
                          <Plus size={18} />
                        </motion.span>
                      </button>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3 }}
                          >
                            <p className="px-6 pb-5 text-[#475569] leading-relaxed">{f.a}</p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* Final call to action */}
        <Reveal>
          <section className="mt-20 ln-card p-8 sm:p-10 text-center">
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F172A]">Ready to get started?</h2>
            <p className="mt-3 max-w-2xl mx-auto text-[#475569] leading-relaxed">
              Send us an enquiry and we'll reply with available groups, dates and the best option for you.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                to="/register"
                className="ln-btn ln-btn-enquire ln-btn-no-glow !px-6 !py-3 !text-sm font-mono tracking-wide"
              >
                Enquire & register
              </Link>
              <Link
                to="/school-college-collaboration"
                className="inline-flex items-center justify-center rounded-full border-2 border-[#1B2A63] bg-[#E7EBF7] px-6 py-3 text-sm font-mono font-bold text-[#1B2A63] transition hover:-translate-y-0.5"
              >
                For schools
              </Link>
            </div>
            <p className="mt-6 text-xs text-[#64748B]">
              All prices in PLN, gross. Launch prices, valid for new bookings and subject to change.
            </p>
            {DETAIL_FILE && (
              <a
                href={DETAIL_FILE}
                download
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-mono text-[#64748B] underline-offset-4 hover:underline"
              >
                <FileSpreadsheet size={14} />
                Detailed price list (Excel)
              </a>
            )}
          </section>
        </Reveal>
      </div>
    </main>
  );
};

export default PricingTemp;
