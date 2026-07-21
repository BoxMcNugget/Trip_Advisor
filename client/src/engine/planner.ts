import type { TripQuery, TripSearchResponse, RouteInfo, TravelOption, GeoPoint } from '../types'
import { rankOptions, normalizeWeights } from './scoring'
import { buildCarOption, DEFAULT_VEHICLE } from './car'
import { getAirport, routeKey, type RouteDataDto } from './sampleData'
import type { DataProvider } from './providers'

// Port of the C# TripPlanningService: gather options from the right provider,
// rank them, build the route map data, attach destination context.

export async function planTrip(query: TripQuery, provider: DataProvider): Promise<TripSearchResponse> {
  let options: TravelOption[]
  let route: RouteInfo
  let priceInsights: TripSearchResponse['priceInsights']

  if (query.mode === 'Car') {
    const drive = await provider.getDrivingRoute(query.origin, query.destination)
    if (!drive) {
      options = []
      route = flightRoute(query)
    } else {
      const vehicle = (query.vehicle ? await provider.lookupVehicle(query.vehicle) : null) ?? DEFAULT_VEHICLE
      const gas = await provider.getGasPrice(routeKey(query.origin, query.destination))
      options = [buildCarOption(vehicle, drive, gas, !!query.returnDate)]
      route = carRoute(drive)
    }
  } else {
    const flights = await provider.getFlights(query)
    options = flights.options
    priceInsights = flights.insights ?? undefined
    route = flightRoute(query)
  }

  const averagePrice = rankOptions(options, query.weights)
  const destination = await provider.getDestination(query.destination)

  return {
    query,
    route,
    options,
    averagePrice,
    weights: normalizeWeights(query.weights),
    destination: destination ?? undefined,
    priceInsights,
  }
}

function flightRoute(query: TripQuery): RouteInfo {
  const from = getAirport(query.origin)
  const to = getAirport(query.destination)
  const origin: GeoPoint = from ? { lat: from.lat, lon: from.lon } : { lat: 0, lon: 0 }
  const dest: GeoPoint = to ? { lat: to.lat, lon: to.lon } : { lat: 0, lon: 0 }

  return {
    mode: 'Flight',
    origin,
    destination: dest,
    originLabel: from ? `${from.city} (${from.code})` : query.origin,
    destinationLabel: to ? `${to.city} (${to.code})` : query.destination,
    distanceMiles: Math.round(milesBetween(origin, dest)),
    routeName: 'Great-circle',
    path: undefined,
  }
}

const carRoute = (r: RouteDataDto): RouteInfo => ({
  mode: 'Car',
  origin: r.origin,
  destination: r.destination,
  originLabel: r.originLabel,
  destinationLabel: r.destinationLabel,
  distanceMiles: Math.round(r.distanceMiles),
  routeName: r.routeName,
  path: r.path,
})

function milesBetween(a: GeoPoint, b: GeoPoint): number {
  const R = 3958.8
  const dLat = toRad(b.lat - a.lat)
  const dLon = toRad(b.lon - a.lon)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLon / 2) ** 2
  return R * 2 * Math.asin(Math.min(1, Math.sqrt(h)))
}

const toRad = (deg: number) => (deg * Math.PI) / 180
