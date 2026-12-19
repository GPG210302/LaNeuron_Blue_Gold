// La Neuron website Worker
// -------------------------------------------------------------
// 1) Serves the website files from the "build" folder (as before).
// 2) Answers ONE address: GET /api/reviews
//    -> Google rating, total review count and up to 5 Google reviews
//       (Google picks which 5; that is a Google limit).
//
// The Google API key is a Cloudflare SECRET named GOOGLE_PLACES_KEY
// (Cloudflare dashboard > laneuronbluegold > Settings > Variables and Secrets).
// It is never written in this file or in GitHub.
//
// Google is asked at most once every CACHE_HOURS; in between, the saved
// answer is reused. If Google fails, the site simply shows the reviews
// from src/data/reviews.js.
// -------------------------------------------------------------

const PLACE_ID = "ChIJrQcYLyVf0IkRjCiz_QKMf2I"; // La Neuron - STEAM Academy on Google Maps
const CACHE_HOURS = 6;

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === "/api/reviews") return getReviews(request, env, ctx);
    return env.ASSETS.fetch(request); // everything else: normal website files
  },
};

async function getReviews(request, env, ctx) {
  const cache = caches.default;
  const cacheKey = new Request(new URL("/api/reviews", request.url).toString());
  const saved = await cache.match(cacheKey);
  if (saved) return saved;

  if (!env.GOOGLE_PLACES_KEY) return json({ error: "not-configured", reviews: [] }, 60);

  try {
    const res = await fetch(`https://places.googleapis.com/v1/places/${PLACE_ID}?languageCode=en`, {
      headers: {
        "X-Goog-Api-Key": env.GOOGLE_PLACES_KEY,
        "X-Goog-FieldMask": "rating,userRatingCount,googleMapsUri,reviews",
      },
    });
    if (!res.ok) throw new Error(`Google answered ${res.status}`);
    const g = await res.json();

    const data = {
      rating: g.rating ?? null,
      count: g.userRatingCount ?? 0,
      mapsUrl: g.googleMapsUri || null,
      writeUrl: `https://search.google.com/local/writereview?placeid=${PLACE_ID}`,
      reviews: (g.reviews || []).map((r) => ({
        id: r.name,
        source: "google",
        name: r.authorAttribution?.displayName || "Google user",
        photo: r.authorAttribution?.photoUri || null,
        profileUrl: r.authorAttribution?.uri || null,
        rating: r.rating ?? 5,
        text: r.originalText?.text || r.text?.text || "",
        date: r.publishTime ? r.publishTime.slice(0, 10) : null,
        url: r.googleMapsUri || g.googleMapsUri || null,
      })),
      updated: new Date().toISOString(),
    };

    const response = json(data, CACHE_HOURS * 3600);
    ctx.waitUntil(cache.put(cacheKey, response.clone()));
    return response;
  } catch (e) {
    console.warn("Reviews: Google unavailable –", e.message);
    return json({ error: "unavailable", reviews: [] }, 300);
  }
}

function json(body, maxAgeSeconds) {
  return new Response(JSON.stringify(body), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": `public, max-age=${maxAgeSeconds}`,
      "X-Robots-Tag": "noindex",
    },
  });
}
