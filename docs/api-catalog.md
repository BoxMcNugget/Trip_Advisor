# Milepost — API catalog

Every data source the app needs, with the best **free / free-tier** option and a trusted link.
Status: ✅ wired · ⏳ planned · ▫ optional.

Legend for "Sign-up": **none** = no key at all · **key** = free key, no credit card · **card** =
free tier but requires a billing/credit card · **approval** = affiliate/partner review.

## Core — makes the comparison work (all free)

| Need | Recommended API | Free? | Sign-up | Link | Status |
|------|-----------------|-------|---------|------|--------|
| **Flights** (prices, stops, times) | **Duffel** (free to start, pay-as-you-go) or **SerpApi Google Flights** (free tier ~100/mo) | Free tier / pay-as-you-go | key | https://duffel.com · https://serpapi.com/google-flights-api | ⏳ swap |
| **Driving route** (distance, time, geometry) | **OpenRouteService** | Free, generous daily quota | key | https://openrouteservice.org/dev | ✅ |
| **Gas prices** (US averages) | **EIA Open Data** | Free | key | https://www.eia.gov/opendata/ | ✅ |
| **Car fuel economy** (MPG by make/model/yr) | **EPA fueleconomy.gov Web Services** | Free | none | https://www.fueleconomy.gov/feg/ws/ | ⏳ |
| **Airport coordinates** (for the map) | **OurAirports** data (or **OpenFlights**) | Free, public-domain CSV — bundle it | none | https://ourairports.com/data/ | ⏳ |
| **Interactive base map** | **MapLibre GL JS** + **MapTiler** tiles (or **Stadia Maps**) | Free tier (with attribution) | key | https://maplibre.org · https://www.maptiler.com · https://stadiamaps.com | ⏳ |
| **Travel advisories / safety** | **US State Dept** official RSS/XML feed (parse in a function); UK FCDO / Canada for other origins | Free | none | https://travel.state.gov/en/international-travel/travel-advisories.html | ⏳ |
| **Weather** (destination overview) | **Open-Meteo** | Free (non-commercial / low volume) | none | https://open-meteo.com | ⏳ |

> **Note (July 2026):** Amadeus decommissioned its free Self-Service portal. Flights now go
> through **Duffel** or **SerpApi** — a small change to the `/api/flights` function.
> **OpenRouteService + EIA** are wired and free (no credit card); paste keys into Cloudflare and
> those turn on immediately. Until a flight key is added, flights use bundled sample data.

## Alternatives (if you outgrow a free tier)

| Need | Alternative | Notes |
|------|-------------|-------|
| Flights | **Duffel** (test mode free), **Kiwi Tequila** (commission), **Travelpayouts** (affiliate) | Travelpayouts/Kiwi double as revenue |
| Routes / map | **Mapbox** (free tier, needs **card**), **Google Maps** (free credit, needs **card**), **HERE** (free tier) | Google/Mapbox need a billing account |
| Gas (station-level) | **CollectAPI** | Paid; station-level detail |

## Enhancements

| Need | API | Free? | Sign-up | Link |
|------|-----|-------|---------|------|
| **Hotels** | **Duffel Stays** or **Booking/Expedia affiliate** | Free to start / affiliate | key / approval | https://duffel.com · https://www.booking.com/affiliate-program |
| Hotels (revenue) | **Booking.com** / **Expedia (EPS/EAN)** affiliate | Free to join | approval | https://www.booking.com/affiliate-program · https://www.expedia.com/affiliates |
| **Food / cost of living** | **Numbeo API** (or a curated static dataset) | Numbeo paid; dataset free | key / none | https://www.numbeo.com/api |
| ▫ Email the report | **Resend** or **EmailJS** (client-side) | Free tier | key | https://resend.com · https://www.emailjs.com |
| ▫ Text the report | **Twilio** | Trial credit, then pay | key + card | https://www.twilio.com |

## Monetization (free to join — this is the revenue side)

| Network | Covers | Sign-up | Link |
|---------|--------|---------|------|
| **Travelpayouts** | Flights + hotels affiliate + data | Easy | https://www.travelpayouts.com |
| **Booking.com Affiliate** | Hotels | approval | https://www.booking.com/affiliate-program |
| **Expedia (EAN)** | Hotels + more | approval | https://www.expedia.com/affiliates |
| **Kiwi.com Tequila** | Flights (booking + commission) | approval | https://tequila.kiwi.com |

## Bottom line

- **To make real data flow now:** OpenRouteService + EIA (free keys, already wired) and a flights
  provider — **Duffel** or **SerpApi** (small `/api/flights` swap). No credit card required.
- **Already free with no key:** car MPG (EPA), airport coords (OurAirports), weather (Open-Meteo),
  advisories (official US State Dept RSS feed — avoid third-party advisory aggregators, most are
  defunct or unverified).
- **Only paid/approval:** station-level gas, Numbeo cost-of-living, and the hotel *affiliate*
  programs (which make you money, so worth it later).
