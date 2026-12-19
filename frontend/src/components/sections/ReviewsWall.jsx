// La Neuron – "What parents say" review wall (home page)
// -------------------------------------------------------------
// A 3D curved wall of review cards that drifts slowly from left to right.
// Hover (or tap on phones) a card: the wall pauses, the card comes
// forward and its full text can be scrolled inside the card.
// Press and drag (mouse or finger) to move the wall by hand.
// Move away (or tap outside): the wall carries on.
//
// WHERE THE REVIEWS COME FROM
//   1. /api/reviews  – live Google rating + up to 5 Google reviews
//                      (frontend/worker/index.js)
//   2. src/data/reviews.js – your own list (older Google reviews,
//                      Instagram, Facebook, LinkedIn, parent feedback)
// Both are combined, duplicates removed, newest first.
// If Google is unavailable, the wall shows your own list only.
//
// To change the look: edit the numbers in LOOK below.
// -------------------------------------------------------------
import { useEffect, useMemo, useRef, useState } from "react";
import { animate, motion, useAnimationFrame, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { ChevronLeft, ChevronRight, Star, ArrowUpRight, Heart } from "lucide-react";
import { OWN_REVIEWS } from "@/data/reviews";

const LOOK = {
  cardWidth: 280, // px, desktop card width
  cardWidthMobile: 220,
  gap: 26, // px between cards along the curve
  visibleAngle: 1.2, // radians either side of centre that stay fully visible (~69°)
  speed: 0.000055, // drift speed (radians per millisecond)
  depth: 1.05, // how strongly the edges come towards you (0 = flat)
  tilt: 1.6, // how much side cards turn inwards (1 = gentle, 2 = strong)
  zoom: 1.1, // how much a hovered card grows (keep small so it never gets cut off)
  cardHeight: 300, // px – every card has the same height; long reviews scroll inside
  cardHeightMobile: 280,
};

const GOOGLE_PROFILE_URL = "https://maps.app.goo.gl/AzidwFTLAon7cMTe6"; // backup "See all reviews" link

const SOURCES = {
  google: { label: "Google", logo: "/brand/google.png", cta: "View on Google" },
  instagram: { label: "Instagram", logo: "/brand/instagram.svg", cta: "View on Instagram" },
  facebook: { label: "Facebook", logo: "/brand/facebook.svg", cta: "View on Facebook" },
  linkedin: { label: "LinkedIn", logo: "/brand/linkedin.svg", cta: "View on LinkedIn" },
  parent: { label: "Parent feedback", logo: null, cta: "View original" },
};

// ---------- data ----------
function useReviews() {
  const [google, setGoogle] = useState(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/reviews")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => !cancelled && d && !d.error && setGoogle(d))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const reviews = useMemo(() => {
    const live = google?.reviews || [];
    const liveNames = new Set(live.map((r) => r.name.trim().toLowerCase()));
    const own = OWN_REVIEWS.filter((r) => !r.hidden)
      .filter((r) => !(r.source === "google" && liveNames.has(String(r.name).trim().toLowerCase())))
      .map((r, i) => ({ id: `own-${i}`, url: r.link || null, ...r }));
    return [...live, ...own].sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
  }, [google]);

  return { reviews, summary: google };
}

// ---------- small parts ----------
function Stars({ value = 5, size = 15 }) {
  return (
    <div className="flex items-center gap-0.5" aria-label={`${value} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          style={{ width: size, height: size }}
          className={i < Math.round(value) ? "fill-amber-400 text-amber-400" : "fill-transparent text-slate-300"}
        />
      ))}
    </div>
  );
}

function SourceBadge({ source }) {
  const s = SOURCES[source] || SOURCES.parent;
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-bold text-slate-700">
      {s.logo ? (
        <img src={s.logo} alt="" className="h-3.5 w-3.5 object-contain" loading="lazy" />
      ) : (
        <Heart className="h-3.5 w-3.5 fill-rose-400 text-rose-400" />
      )}
      {s.label}
    </span>
  );
}

function Avatar({ name, photo }) {
  const [broken, setBroken] = useState(false);
  const initials = String(name || "?")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  if (photo && !broken)
    return (
      <img
        src={photo}
        alt=""
        referrerPolicy="no-referrer"
        onError={() => setBroken(true)}
        className="h-9 w-9 rounded-full object-cover ring-2 ring-white"
        loading="lazy"
      />
    );
  return (
    <span className="grid h-9 w-9 place-items-center rounded-full bg-[#1B2A63] text-xs font-bold text-white ring-2 ring-white">
      {initials}
    </span>
  );
}

const fmtDate = (d) => {
  if (!d) return "";
  const date = new Date(d);
  return Number.isNaN(date.getTime()) ? "" : date.toLocaleDateString("en-GB", { month: "short", year: "numeric" });
};

// ---------- one card on the curved wall ----------
function WallCard({ review, index, step, loop, offset, radius, width, height, active, onEnter, onLeave, onTap, wasDragged }) {
  const focus = useMotionValue(0);
  useEffect(() => {
    const ctl = animate(focus, active ? 1 : 0, { duration: 0.45, ease: [0.22, 1, 0.36, 1] });
    return () => ctl.stop();
  }, [active, focus]);

  // position of this card on the curve (radians, 0 = centre)
  const angle = useTransform(offset, (o) => {
    let p = (index * step + o) % loop;
    if (p < 0) p += loop;
    return p - loop / 2;
  });

  const x = useTransform(angle, (a) => Math.sin(a) * radius);
  const z = useTransform([angle, focus], ([a, f]) => (1 - Math.cos(a)) * radius * LOOK.depth + f * 60);
  const rotateY = useTransform([angle, focus], ([a, f]) => ((-a * 180) / Math.PI) * LOOK.tilt * (1 - f));
  const scale = useTransform(focus, [0, 1], [1, LOOK.zoom]);
  const opacity = useTransform(angle, (a) => {
    const d = Math.abs(a);
    if (d <= LOOK.visibleAngle) return 1;
    return Math.max(0, 1 - (d - LOOK.visibleAngle) / 0.22);
  });
  const zIndex = useTransform([angle, focus], ([a, f]) => (f > 0.01 ? 500 : Math.round((1 - Math.cos(a)) * 100)));
  const pointerEvents = useTransform(opacity, (o) => (o > 0.5 ? "auto" : "none"));

  const s = SOURCES[review.source] || SOURCES.parent;
  const date = fmtDate(review.date);

  return (
    <motion.article
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      onFocus={onEnter}
      onBlur={onLeave}
      onClick={(e) => {
        e.stopPropagation();
        if (!wasDragged()) onTap();
      }}
      tabIndex={0}
      style={{
        position: "absolute",
        left: "50%",
        top: "50%",
        width,
        marginLeft: -width / 2,
        x,
        y: "-50%",
        z,
        rotateY,
        scale,
        opacity,
        zIndex,
        pointerEvents,
        transformStyle: "preserve-3d",
      }}
      className="outline-none"
    >
      <div
        className={`relative flex flex-col overflow-hidden rounded-[2rem] border bg-white p-5 transition-[box-shadow,border-color] duration-300 ${
          active
            ? "border-amber-300 shadow-[0_28px_70px_-30px_rgba(15,23,42,0.35)]"
            : "border-slate-200 shadow-[0_24px_60px_-36px_rgba(15,23,42,0.18)]"
        }`}
        style={{ height }}
      >

        <div className="relative flex items-center justify-between gap-2">
          <SourceBadge source={review.source} />
          {review.rating ? <Stars value={review.rating} size={14} /> : null}
        </div>

        <div
          className={`ln-review-text relative mt-4 min-h-0 flex-1 pr-1 text-[0.95rem] leading-relaxed text-slate-700 ${
            active ? "overflow-y-auto" : "overflow-hidden"
          }`}
          onWheel={(e) => active && e.stopPropagation()}
        >
          <p className={active ? "" : "line-clamp-5"}>“{review.text}”</p>
        </div>

        <div className="relative shrink-0 pt-3">
          <div className="h-px w-full bg-gradient-to-r from-slate-300/70 to-transparent" />
          <div className="mt-3 flex items-center gap-3">
            <Avatar name={review.name} photo={review.photo} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-slate-900">{review.name}</p>
              {date && <p className="text-xs text-slate-500">{date}</p>}
            </div>
            {review.url && (
              <a
                href={review.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                onPointerDown={(e) => e.stopPropagation()}
                title={s.cta}
                className={`inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-bold transition ${
                  active ? "bg-[#1B2A63] text-white hover:bg-[#0F172A]" : "bg-slate-100 text-slate-600"
                }`}
              >
                {s.cta.replace("View on ", "")}
                <ArrowUpRight className="h-3 w-3" />
              </a>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
}

// ---------- the wall ----------
function CurvedWall({ reviews }) {
  const reduce = useReducedMotion();
  const stageRef = useRef(null);
  const [stageW, setStageW] = useState(1200);
  const [active, setActive] = useState(null);
  const offset = useMotionValue(0);
  const paused = useRef(false);

  useEffect(() => {
    if (!stageRef.current) return;
    const ro = new ResizeObserver(([e]) => setStageW(e.contentRect.width));
    ro.observe(stageRef.current);
    return () => ro.disconnect();
  }, []);

  const isSmall = stageW < 700;
  const width = isSmall ? LOOK.cardWidthMobile : LOOK.cardWidth;
  const height = isSmall ? LOOK.cardHeightMobile : LOOK.cardHeight;
  const radius = Math.max(320, (stageW / 2) / Math.sin(LOOK.visibleAngle));
  const step = (width + LOOK.gap) / radius;

  // repeat the reviews until the curve is long enough to loop smoothly
  const slots = useMemo(() => {
    if (!reviews.length) return [];
    // Repeat the WHOLE list (never part of it), so the same review is always
    // a full round apart and never appears twice next to each other.
    const minSlots = Math.ceil((2 * (LOOK.visibleAngle + 0.3)) / step);
    const rounds = Math.max(1, Math.ceil(minSlots / reviews.length));
    return Array.from({ length: reviews.length * rounds }, (_, i) => reviews[i % reviews.length]);
  }, [reviews, step]);
  const loop = slots.length * step;

  // ---- press-and-drag to move the wall ----
  const drag = useRef({ down: false, startX: 0, lastX: 0, lastT: 0, v: 0, moved: false });
  const [dragging, setDragging] = useState(false);
  const wasDragged = () => drag.current.moved;

  const onPointerDown = (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    drag.current = { down: true, startX: e.clientX, lastX: e.clientX, lastT: performance.now(), v: 0, moved: false };
  };
  const onPointerMove = (e) => {
    const d = drag.current;
    if (!d.down) return;
    const dx = e.clientX - d.lastX;
    if (!d.moved && Math.abs(e.clientX - d.startX) > 6) {
      d.moved = true;
      setDragging(true);
      setActive(null);
      e.currentTarget.setPointerCapture?.(e.pointerId);
    }
    if (!d.moved) return;
    const now = performance.now();
    d.v = dx / Math.max(1, now - d.lastT); // px per ms
    d.lastX = e.clientX;
    d.lastT = now;
    offset.set(offset.get() + dx / radius);
  };
  const onPointerUp = () => {
    const d = drag.current;
    if (!d.down) return;
    d.down = false;
    if (d.moved) {
      setDragging(false);
      // a little glide after letting go
      animate(offset, offset.get() + (d.v * 320) / radius, { duration: 0.7, ease: [0.22, 1, 0.36, 1] });
      setTimeout(() => (drag.current.moved = false), 50);
    }
  };

  useEffect(() => {
    paused.current = active !== null || dragging;
  }, [active, dragging]);

  useAnimationFrame((_, delta) => {
    if (reduce || paused.current || document.hidden) return;
    offset.set(offset.get() + delta * LOOK.speed); // + = left to right
  });

  const nudge = (dir) => {
    setActive(null);
    animate(offset, offset.get() + dir * step, { duration: 0.6, ease: [0.22, 1, 0.36, 1] });
  };

  // tap outside a card (phones) resumes the wall
  useEffect(() => {
    if (active === null) return;
    const resume = () => setActive(null);
    window.addEventListener("click", resume);
    return () => window.removeEventListener("click", resume);
  }, [active]);

  return (
    <div className="mt-10">
      <div
        ref={stageRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onPointerLeave={onPointerUp}
        className={`relative mx-auto w-full max-w-[1600px] overflow-hidden select-none ${
          dragging ? "cursor-grabbing" : "cursor-grab"
        }`}
        style={{
          touchAction: "pan-y", // phones: vertical swipe still scrolls the page
          height: (isSmall ? LOOK.cardHeightMobile : LOOK.cardHeight) + 170,
          perspective: isSmall ? 900 : 1300,
          // soft fade at both edges that works on any background colour
          WebkitMaskImage: "linear-gradient(90deg, transparent 0, #000 7%, #000 93%, transparent 100%)",
          maskImage: "linear-gradient(90deg, transparent 0, #000 7%, #000 93%, transparent 100%)",
        }}
      >
        {/* soft floor shadow – background stays transparent */}
        <div className="pointer-events-none absolute inset-x-[8%] bottom-6 h-16 rounded-full bg-[#1B2A63]/10 blur-3xl" />
        <div className="absolute inset-0" style={{ transformStyle: "preserve-3d" }}>
          {slots.map((r, i) => (
            <WallCard
              key={`${r.id}-${i}`}
              review={r}
              index={i}
              step={step}
              loop={loop}
              offset={offset}
              radius={radius}
              width={width}
              height={height}
              wasDragged={wasDragged}
              active={active === i}
              onEnter={() => setActive(i)}
              onLeave={() => setActive((a) => (a === i ? null : a))}
              onTap={() => setActive((a) => (a === i ? null : i))}
            />
          ))}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => nudge(-1)}
          aria-label="Previous review"
          className="grid h-11 w-11 place-items-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:border-slate-300"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <p className="text-xs text-slate-500">
          {isSmall ? "Tap a card to read it · swipe to move" : "Hover a card to read it · drag to move"}
        </p>
        <button
          type="button"
          onClick={() => nudge(1)}
          aria-label="Next review"
          className="grid h-11 w-11 place-items-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:border-slate-300"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}

// ---------- section ----------
export function ReviewsWall({ heading }) {
  const { reviews, summary } = useReviews();
  if (!reviews.length) return null;

  const seeAll = summary?.mapsUrl || GOOGLE_PROFILE_URL;
  const write = summary?.writeUrl || GOOGLE_PROFILE_URL;

  return (
    <section
      aria-label="Reviews"
      className="relative overflow-hidden bg-[linear-gradient(180deg,#ffffff_0%,#f8fafc_100%)] py-16 lg:py-24"
    >
      <style>{`
        .ln-review-text::-webkit-scrollbar { width: 4px; }
        .ln-review-text::-webkit-scrollbar-thumb { background: rgba(27,42,99,0.25); border-radius: 4px; }
        .ln-review-text { scrollbar-width: thin; scrollbar-color: rgba(27,42,99,0.25) transparent; }
      `}</style>
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-amber-600">
            {heading?.overline || "Families trust us"}
          </p>
          <h2 className="mt-3 text-4xl font-bold tracking-tight text-slate-900 md:text-5xl">
            {heading?.title || "What Parents Say"}
          </h2>
        </div>

        {/* Google summary */}
        <div className="mx-auto mt-8 flex max-w-3xl flex-wrap items-center justify-center gap-3 sm:gap-4">
          {summary?.rating ? (
            <div className="inline-flex items-center gap-3 rounded-full border border-slate-200 bg-white px-4 py-2 shadow-sm">
              <img src="/brand/google.png" alt="Google" className="h-5 w-5 object-contain" />
              <span className="text-lg font-extrabold text-slate-900">{Number(summary.rating).toFixed(1)}</span>
              <Stars value={summary.rating} size={16} />
              <span className="text-sm text-slate-500">
                {summary.count} Google review{summary.count === 1 ? "" : "s"}
              </span>
            </div>
          ) : null}
          <a
            href={seeAll}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#1B2A63] bg-[#E7EBF7] px-4 py-2 text-sm font-bold text-[#1B2A63] transition hover:-translate-y-0.5"
          >
            See all reviews <ArrowUpRight className="h-4 w-4" />
          </a>
          <a
            href={write}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#C9A227] px-4 py-2 text-sm font-bold text-[#0F172A] transition hover:-translate-y-0.5"
          >
            Write a review <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
      </div>

      <CurvedWall reviews={reviews} />

      <p className="mx-auto mt-6 max-w-2xl px-6 text-center text-xs leading-relaxed text-slate-500">
        Google reviews are shown automatically as posted on Google. Other reviews are shared with the families'
        permission and link to where they were first posted.
      </p>
    </section>
  );
}

export default ReviewsWall;
