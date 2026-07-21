# Real APIs & Cloudflare Pages

Milepost runs as a **static React site** with **Cloudflare Pages Functions** holding the API keys.
The browser calls `/api/*`; the functions call the real providers and cache. If a key isn't set
(or a call fails), the function returns **sample data**, so the app always works.

## The functions

| Endpoint | Provider | Env var(s) | Falls back to |
|----------|----------|-----------|---------------|
| `POST /api/flights` | SerpApi (Google Flights) | `SERPAPI_KEY` | sample flights |
| `GET /api/route` | OpenRouteService directions | `ORS_API_KEY` | sample route |
| `GET /api/gas` | EIA weekly gasoline price | `EIA_API_KEY` | sample price |

Code lives in `client/functions/` (`_lib/` = shared, `api/` = endpoints).

## Get the free keys

- **Flights — SerpApi (Google Flights)** — https://serpapi.com → sign up → copy your API key →
  set it as **`SERPAPI_KEY`**. Free tier (~100 searches/mo). One key also covers price-insights
  (returned in the same response) and the optional booking-options endpoint.
- **OpenRouteService** — https://openrouteservice.org/dev → sign up → create a token.
- **EIA** — https://www.eia.gov/opendata/register.php → free API key by email.

## Set the keys in Cloudflare Pages

Cloudflare dashboard → your Pages project → **Settings → Environment variables** → add each as a
**Secret** (Production, and Preview if you want). No keys ever live in the repo or the browser.

## Cloudflare Pages build settings

- **Root directory:** `client`
- **Build command:** `npm run build`
- **Build output directory:** `dist`
- Functions in `client/functions/` are detected automatically.

## Test real APIs locally (optional)

```bash
cd client
# put keys in client/.dev.vars (gitignored), e.g.:
#   SERPAPI_KEY=...
#   ORS_API_KEY=...
#   EIA_API_KEY=...
npm run build
npx wrangler pages dev dist
```

Plain `npm run dev` (Vite) never runs the functions — it always uses sample data, which is fine
for UI work.

## Known limitation

The route **map** needs airport coordinates, which currently come from the small bundled
`airports.json` (ORD, DEN, MCI, MSP, …). Real flights between airports outside that list will show
correct prices/times but a flat map until we bundle a fuller IATA→coordinates dataset.
