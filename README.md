# Milepost — Trip Planner

A multimodal travel comparison app. Enter an origin, destination, and dates, and Milepost
compares **flights** and **driving**, ranks them by a transparent "best value" score, draws the
route on a map, and surrounds the trip with lodging, food, and safety context.

Guided 3-step workflow: **① Your trip → ② Compare → ③ Review & book.**

## Stack

- **Frontend + engine:** React + TypeScript + Vite (`/client`). The comparison engine
  (ranking, car fuel math) runs **in the browser** — no backend, no database.
- **Real-data layer:** Cloudflare Pages **Functions** (`/client/functions`) hold the API keys and
  call real providers (Amadeus flights, OpenRouteService routing, EIA gas), with **sample-data
  fallback** when a key isn't set. See [docs/real-apis.md](docs/real-apis.md).
- **Hosting:** Cloudflare Pages (static site + functions), free tier, auto-deploys on git push.

> `/server` holds the original ASP.NET Core implementation the engine was ported from. It's no
> longer used and can be removed.

## Run it locally

```bash
cd client
npm install     # first time only
npm run dev     # http://localhost:5173
```

Plain `npm run dev` always uses **sample data** (the functions don't run under Vite). To exercise
the real APIs locally, add keys to `client/.dev.vars` and run `npm run build && npx wrangler pages dev dist`
— details in [docs/real-apis.md](docs/real-apis.md).

## How it fits together

```
Browser (React)
  ├─ engine/planner.ts     orchestrates a search
  ├─ engine/scoring.ts     weighted best-value ranking + badges   (no keys — runs client-side)
  ├─ engine/car.ts         fuel-cost estimate (gas or EV)         (no keys — runs client-side)
  └─ engine/functionsProvider.ts ──/api/*──▶ Cloudflare Functions (hold keys, call real APIs,
                                              fall back to bundled sample data)
```

The `DataProvider` interface is the seam: `SampleDataProvider` (bundled JSON) and
`FunctionsProvider` (real APIs) are interchangeable without touching the UI.

## Project layout

```
/client
  /src/engine     scoring, car math, planner, providers, sample data (the ported C# logic)
  /src/components React UI (3-step workflow, route map, option cards, review)
  /functions      Cloudflare Pages Functions: _lib (Amadeus/ORS/EIA) + api (/flights,/route,/gas)
/docs             real-apis.md — keys, env vars, Cloudflare setup
/mockups          the original clickable design mockup
/server           original ASP.NET Core version (retired; kept for reference)
```

## Roadmap

- **Done:** client-side comparison engine, full workflow UI, route map, Cloudflare Functions +
  real-API wiring with sample fallback.
- **Next:** downloadable trip report (client-side, no DB); deploy to Cloudflare Pages + GitHub;
  wire real API keys; fuller airport dataset for maps on arbitrary routes; affiliate links.
