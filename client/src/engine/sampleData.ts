import airportsJson from './data/airports.json'
import flightsJson from './data/flights.json'
import vehiclesJson from './data/vehicles.json'
import fuelJson from './data/fuel.json'
import routesJson from './data/routes.json'
import destinationsJson from './data/destinations.json'
import type { Airport, VehicleSpec, DestinationOverview, GeoPoint, OvernightStop } from '../types'

// ---- Shapes of the bundled sample JSON (mirror the old C# DTOs) ----
interface AirportInfo { name: string; city: string; lat: number; lon: number }

export interface FlightDto {
  id: string
  carrier: string
  carrierCode: string
  color: string
  aircraft: string
  flightNumber: string
  price: number
  rating: number
  ratingCount: number
  durationMinutes: number
  segments: { fromCode: string; toCode: string; departure: string; arrival: string; durationMinutes: number; gate?: string; terminal?: string }[]
  layovers: { airportCode: string; minutes: number }[]
  amenities?: { wifi: string; entertainment: string; meal: string; power: string; freeBags: number }
  highlights: string[]
  priceBreakdown?: { lines: { label: string; amount: number; included?: boolean }[]; total: number }
  bookingUrl: string
}

export interface RouteDataDto {
  routeName: string
  distanceMiles: number
  driveMinutes: number
  originLabel: string
  destinationLabel: string
  origin: GeoPoint
  destination: GeoPoint
  path: GeoPoint[]
  overnightStops: OvernightStop[]
}

interface FuelDto { defaultPricePerGallon: number; byRoute: Record<string, number> }

const airports = airportsJson as Record<string, AirportInfo>
const flights = flightsJson as Record<string, FlightDto[]>
const vehicles = vehiclesJson as VehicleSpec[]
const fuel = fuelJson as FuelDto
const routes = routesJson as Record<string, RouteDataDto>
const destinations = destinationsJson as Record<string, DestinationOverview>

export const sample = { airports, flights, vehicles, fuel, routes, destinations }

export const routeKey = (origin: string, destination: string): string =>
  `${origin.trim().toUpperCase()}-${destination.trim().toUpperCase()}`

export function resolveAirport(code: string): Airport {
  const a = airports[code]
  return a ? { code, name: a.name, city: a.city, lat: a.lat, lon: a.lon } : { code, name: code, city: code, lat: 0, lon: 0 }
}

export const getAirport = (code: string): Airport | null =>
  airports[code] ? resolveAirport(code) : null
