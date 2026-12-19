# Here are your Instructions
testing the Push    
testing  2nd push without terminal

## How reviews work (home page "What Parents Say")

- **Live Google reviews**: `frontend/worker/index.js` answers `/api/reviews` with the Google rating, review count and up to 5 reviews (Google's limit). It asks Google at most every 6 hours.
- **Google API key**: Cloudflare secret `GOOGLE_PLACES_KEY` (dashboard > Workers & Pages > laneuronbluegold > Settings > Variables and Secrets). For local testing it lives in `frontend/.dev.vars` (never committed).
- **Own list**: `frontend/src/data/reviews.js` holds older Google reviews, Instagram/Facebook/LinkedIn comments and parent feedback. Instructions are at the top of the file.
- **The wall itself**: `frontend/src/components/sections/ReviewsWall.jsx`. Speed, curve and card size are in the `LOOK` block at the top.
- If Google is unavailable, the wall shows the own list only.
- Local test: `cd frontend && npm run build && npx wrangler dev --port 8787`, then open http://localhost:8787 in Chrome. Safari shows a blank page on http://localhost because of the site's https-only security headers.
