import type { TravelOption, VehicleSpec, VehicleSelection, DestinationOverview, FlightItinerary, Layover, TripQuery, PriceInsights } from '../types'
import { sample, routeKey, resolveAirport, type FlightDto, type RouteDataDto } from './sampleData'

export interface FlightsResult { options: TravelOption[]; insights: PriceInsights | null }

// Dev-only placeholder so the price-insights bar renders in local `vite dev`. Real insights
// come from SerpApi in production.
const SAMPLE_INSIGHTS: PriceInsights = {
  priceLevel: 'typical',
  lowestPrice: 96,
  typicalRange: [168, 324],
  history: Array.from({ length: 32 }, (_, i) => ({
    date: `2026-06-${String((i % 30) + 1).padStart(2, '0')}`,
    price: 235 + Math.round(45 * Math.sin(i / 3) - i),
  })),
}

/**
 * The data seam. Today: SampleDataProvider (bundled JSON, runs in the browser).
 * Later: a FunctionsProvider whose methods fetch('/api/flights') etc. from Cloudflare
 * Functions (which hold the real API keys) and fall back to sample on failure.
 */
export interface DataProvider {
  getFlights(query: TripQuery): Promise<FlightsResult>
  getDrivingRoute(origin: string, destination: string): Promise<RouteDataDto | null>
  getGasPrice(routeKey: string): Promise<number>
  lookupVehicle(selection: VehicleSelection): Promise<VehicleSpec | null>
  getVehicles(): Promise<VehicleSpec[]>
  getDestination(destinationCode: string): Promise<DestinationOverview | null>
}

export class SampleDataProvider implements DataProvider {
  async getFlights(query: TripQuery): Promise<FlightsResult> {
    const key = routeKey(query.origin, query.destination)
    const flights = sample.flights[key] ?? sample.flights['ORD-DEN'] ?? []
    return { options: flights.map((f) => mapFlight(f, Math.max(1, query.travelers))), insights: SAMPLE_INSIGHTS }
  }

  async getDrivingRoute(origin: string, destination: string): Promise<RouteDataDto | null> {
    const key = routeKey(origin, destination)
    return sample.routes[key] ?? sample.routes['ORD-DEN'] ?? null
  }

  async getGasPrice(key: string): Promise<number> {
    return sample.fuel.byRoute[key] ?? sample.fuel.defaultPricePerGallon
  }

  async lookupVehicle(sel: VehicleSelection): Promise<VehicleSpec | null> {
    return (
      sample.vehicles.find(
        (v) => v.year === sel.year &&
          v.make.toLowerCase() === sel.make.toLowerCase() &&
          v.model.toLowerCase() === sel.model.toLowerCase(),
      ) ?? null
    )
  }

  async getVehicles(): Promise<VehicleSpec[]> {
    return sample.vehicles
  }

  async getDestination(code: string): Promise<DestinationOverview | null> {
    return sample.destinations[code.trim().toUpperCase()] ?? null
  }
}

export function mapFlight(f: FlightDto, travelers: number): TravelOption {
  const segments = f.segments.map((s) => ({
    carrier: f.carrier,
    carrierCode: f.carrierCode,
    flightNumber: f.flightNumber,
    aircraft: f.aircraft,
    from: resolveAirport(s.fromCode),
    to: resolveAirport(s.toCode),
    departure: s.departure,
    arrival: s.arrival,
    durationMinutes: s.durationMinutes,
  }))

  const layovers: Layover[] = f.layovers.map((l) => ({ airport: resolveAirport(l.airportCode), minutes: l.minutes }))

  const itinerary: FlightItinerary = {
    segments,
    layovers,
    stops: Math.max(0, segments.length - 1),
    totalDurationMinutes: f.durationMinutes,
    overnight: false,
  }

  return {
    id: f.id,
    mode: 'Flight',
    provider: f.carrier,
    providerCode: f.carrierCode,
    providerColor: f.color,
    price: f.price * travelers,
    currency: 'USD',
    durationMinutes: f.durationMinutes,
    rating: f.rating,
    ratingCount: f.ratingCount,
    stops: itinerary.stops,
    flight: itinerary,
    amenities: f.amenities ? { ...f.amenities } : undefined,
    priceBreakdown: f.priceBreakdown
      ? { lines: f.priceBreakdown.lines.map((l) => ({ label: l.label, amount: l.amount, included: l.included ?? false })), total: f.priceBreakdown.total }
      : undefined,
    bookingUrl: f.bookingUrl,
    highlights: f.highlights,
    score: 0,
    savingsVsAverage: 0,
    badges: [],
  }
}
