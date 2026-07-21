import type { TravelOption, VehicleSpec, VehicleSelection, DestinationOverview, TripQuery } from '../types'
import type { RouteDataDto } from './sampleData'
import { type DataProvider, SampleDataProvider } from './providers'

/**
 * Talks to the Cloudflare Functions (/api/*), which hold the real API keys.
 * Any failure — no function (local Vite dev), missing key, network/parse error —
 * transparently falls back to bundled sample data, so the app always works.
 */
export class FunctionsProvider implements DataProvider {
  private sample = new SampleDataProvider()

  async getFlights(query: TripQuery): Promise<TravelOption[]> {
    const r = await fetchJson<TravelOption[]>('/api/flights', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(query),
    })
    return r && r.length > 0 ? r : this.sample.getFlights(query)
  }

  async getDrivingRoute(origin: string, destination: string): Promise<RouteDataDto | null> {
    const r = await fetchJson<RouteDataDto>(`/api/route?origin=${enc(origin)}&destination=${enc(destination)}`)
    return r ?? this.sample.getDrivingRoute(origin, destination)
  }

  async getGasPrice(routeKey: string): Promise<number> {
    const r = await fetchJson<{ pricePerGallon: number }>(`/api/gas?route=${enc(routeKey)}`)
    return typeof r?.pricePerGallon === 'number' ? r.pricePerGallon : this.sample.getGasPrice(routeKey)
  }

  // No real API wired for these yet — served from sample data.
  lookupVehicle(selection: VehicleSelection): Promise<VehicleSpec | null> {
    return this.sample.lookupVehicle(selection)
  }
  getVehicles(): Promise<VehicleSpec[]> {
    return this.sample.getVehicles()
  }
  getDestination(destinationCode: string): Promise<DestinationOverview | null> {
    return this.sample.getDestination(destinationCode)
  }
}

const enc = encodeURIComponent

/** Fetches JSON, returning null on any non-OK / non-JSON / thrown result (→ caller falls back). */
async function fetchJson<T>(url: string, init?: RequestInit): Promise<T | null> {
  try {
    const res = await fetch(url, init)
    if (!res.ok) return null
    const ct = res.headers.get('content-type') ?? ''
    if (!ct.includes('application/json')) return null
    return (await res.json()) as T
  } catch {
    return null
  }
}
