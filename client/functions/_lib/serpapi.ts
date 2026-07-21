import type { TravelOption, FlightSegment, Layover, PriceInsights } from '../../src/types'
import type { TripQuery } from '../../src/types'
import { resolveAirport } from '../../src/engine/sampleData'
import { round2, airlineColor } from './util'

export interface SerpEnv { SERPAPI_KEY?: string }
export interface FlightsResult { options: TravelOption[]; insights: PriceInsights | null }

export const hasSerp = (env: SerpEnv): boolean => !!env.SERPAPI_KEY

const cabinClass: Record<string, string> = { Economy: '1', PremiumEconomy: '2', Business: '3', First: '4' }

/** Calls SerpApi's Google Flights engine → mapped options plus Google's price insights. Throws on failure. */
export async function searchFlights(query: TripQuery, env: SerpEnv): Promise<FlightsResult> {
  const roundTrip = !!query.returnDate
  const params = new URLSearchParams({
    engine: 'google_flights',
    departure_id: query.origin,
    arrival_id: query.destination,
    outbound_date: query.departDate ?? '',
    currency: 'USD',
    hl: 'en',
    adults: String(Math.max(1, query.travelers || 1)),
    type: roundTrip ? '1' : '2',
    api_key: env.SERPAPI_KEY!,
  })
  if (roundTrip) params.set('return_date', query.returnDate!)
  if (query.cabin && cabinClass[query.cabin]) params.set('travel_class', cabinClass[query.cabin])

  const res = await fetch(`https://serpapi.com/search.json?${params.toString()}`)
  if (!res.ok) throw new Error(`serpapi ${res.status}`)

  const body = (await res.json()) as SerpResponse
  if (body.error) throw new Error(`serpapi: ${body.error}`)

  const groups = [...(body.best_flights ?? []), ...(body.other_flights ?? [])]
  const options = groups.map((g, i) => mapGroup(g, i, query)).filter((o): o is TravelOption => o !== null)

  const pi = body.price_insights
  const insights: PriceInsights | null = pi
    ? {
        lowestPrice: pi.lowest_price,
        priceLevel: pi.price_level,
        typicalRange: pi.typical_price_range,
        history: (pi.price_history ?? [])
          .filter((p) => Array.isArray(p) && typeof p[1] === 'number')
          .map(([ts, price]) => ({ date: new Date(ts * 1000).toISOString().slice(0, 10), price })),
      }
    : null

  return { options, insights }
}

function mapGroup(g: SerpFlightGroup, index: number, query: TripQuery): TravelOption | null {
  if (!g.flights?.length) return null

  const segments: FlightSegment[] = g.flights.map((f) => ({
    carrier: f.airline ?? '',
    carrierCode: codeOf(f.flight_number, f.airline),
    flightNumber: f.flight_number ?? '',
    aircraft: f.airplane ?? '',
    from: resolveAirport(f.departure_airport.id),
    to: resolveAirport(f.arrival_airport.id),
    departure: toIso(f.departure_airport.time),
    arrival: toIso(f.arrival_airport.time),
    durationMinutes: f.duration ?? 0,
  }))

  const layovers: Layover[] = (g.layovers ?? []).map((l) => ({ airport: resolveAirport(l.id), minutes: l.duration }))
  const stops = segments.length - 1
  const lead = g.flights[0]
  const code = codeOf(lead.flight_number, lead.airline)
  const cabin = lead.travel_class ?? 'Economy'
  const amenities = parseAmenities(lead.extensions ?? [])

  return {
    id: `${code}-${lead.flight_number ?? index}`.replace(/\s+/g, ''),
    mode: 'Flight',
    provider: lead.airline ?? code,
    providerCode: code,
    providerColor: airlineColor(code),
    price: g.price ?? 0,
    currency: 'USD',
    durationMinutes: g.total_duration ?? segments.reduce((t, s) => t + s.durationMinutes, 0),
    rating: 4.0, // Google Flights has no airline rating; neutral default
    ratingCount: 0,
    stops,
    flight: { segments, layovers, stops, totalDurationMinutes: g.total_duration ?? 0, overnight: !!g.flights.some((f) => f.overnight) },
    amenities,
    priceBreakdown: { lines: [{ label: query.returnDate ? 'Fare (round trip)' : 'Fare (one way)', amount: round2(g.price ?? 0), included: false }], total: round2(g.price ?? 0) },
    bookingUrl: `https://www.google.com/travel/flights?q=${encodeURIComponent(
      `flights from ${query.origin} to ${query.destination}` +
        (query.departDate ? ` on ${query.departDate}` : '') +
        (query.returnDate ? ` returning ${query.returnDate}` : ''),
    )}`,
    highlights: [stops === 0 ? 'Nonstop' : `${stops} stop${stops > 1 ? 's' : ''}`, cabin],
    score: 0,
    savingsVsAverage: 0,
    badges: [],
  }
}

// "UA 1523" -> "UA"; fall back to first 2 letters of the airline name.
function codeOf(flightNumber?: string, airline?: string): string {
  const m = /^([A-Z0-9]{2})/.exec((flightNumber ?? '').trim())
  if (m) return m[1]
  return (airline ?? '??').slice(0, 2).toUpperCase()
}

// SerpApi times are "YYYY-MM-DD HH:MM" -> ISO "YYYY-MM-DDTHH:MM:00".
const toIso = (t?: string): string => (t ? t.replace(' ', 'T') + ':00' : '')

function parseAmenities(ext: string[]): { wifi: string; entertainment: string; meal: string; power: string; freeBags: number } {
  const has = (kw: string) => ext.some((e) => e.toLowerCase().includes(kw))
  const wifiExt = ext.find((e) => e.toLowerCase().includes('wi-fi'))
  return {
    wifi: wifiExt ? (wifiExt.toLowerCase().includes('fee') ? '$ · paid' : 'Free') : 'None',
    entertainment: has('video') || has('entertainment') ? 'On-demand video' : 'None',
    meal: has('meal') || has('food') ? 'Meal service' : 'None',
    power: has('power') || has('usb') ? 'In-seat power' : 'None',
    freeBags: 0,
  }
}

// ---- Minimal shapes of the SerpApi Google Flights response we use ----
interface SerpResponse {
  error?: string
  best_flights?: SerpFlightGroup[]
  other_flights?: SerpFlightGroup[]
  price_insights?: {
    lowest_price?: number
    price_level?: string
    typical_price_range?: [number, number]
    price_history?: [number, number][]
  }
}
interface SerpFlightGroup {
  flights: SerpFlight[]
  layovers?: { duration: number; name: string; id: string; overnight?: boolean }[]
  total_duration?: number
  price?: number
}
interface SerpFlight {
  departure_airport: { id: string; name: string; time: string }
  arrival_airport: { id: string; name: string; time: string }
  duration?: number
  airline?: string
  flight_number?: string
  airplane?: string
  travel_class?: string
  extensions?: string[]
  overnight?: boolean
}
