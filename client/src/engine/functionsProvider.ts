import type { VehicleSpec, VehicleSelection, DestinationOverview, TripQuery } from '../types'
import type { RouteDataDto } from './sampleData'
import { type DataProvider, type FlightsResult, SampleDataProvider } from './providers'

// In production the app shows real data or a clear error — never sample data dressed as real.
// In local `vite dev` (where the /api functions don't run) it falls back to sample so the UI
// can still be built. Run `wrangler dev` with keys in .dev.vars to exercise the real APIs locally.
const DEV = import.meta.env.DEV

export class FunctionsProvider implements DataProvider {
  private sample = new SampleDataProvider()

  async getFlights(query: TripQuery): Promise<FlightsResult> {
    try {
      return await postJson<FlightsResult>('/api/flights', query)
    } catch (e) {
      if (DEV) return this.sample.getFlights(query)
      throw asError(e)
    }
  }

  async getDrivingRoute(origin: string, destination: string): Promise<RouteDataDto | null> {
    try {
      return await getJson<RouteDataDto>(`/api/route?origin=${enc(origin)}&destination=${enc(destination)}`)
    } catch (e) {
      if (DEV) return this.sample.getDrivingRoute(origin, destination)
      throw asError(e)
    }
  }

  async getGasPrice(routeKey: string): Promise<number> {
    try {
      const r = await getJson<{ pricePerGallon: number }>(`/api/gas?route=${enc(routeKey)}`)
      return r.pricePerGallon
    } catch (e) {
      if (DEV) return this.sample.getGasPrice(routeKey)
      throw asError(e)
    }
  }

  // Real MPG from the EPA (via /api/vehicle). Errors in production (no fake numbers);
  // dev falls back to the bundled catalog.
  async lookupVehicle(selection: VehicleSelection): Promise<VehicleSpec | null> {
    try {
      return await getJson<VehicleSpec>(
        `/api/vehicle?kind=mpg&year=${selection.year}&make=${enc(selection.make)}&model=${enc(selection.model)}`,
      )
    } catch (e) {
      if (DEV) return this.sample.lookupVehicle(selection)
      throw asError(e)
    }
  }
  getVehicles(): Promise<VehicleSpec[]> {
    return this.sample.getVehicles()
  }

  // No real lodging/food/advisory source wired yet — show it only in dev, hidden in prod.
  getDestination(destinationCode: string): Promise<DestinationOverview | null> {
    return DEV ? this.sample.getDestination(destinationCode) : Promise.resolve(null)
  }
}

const enc = encodeURIComponent

async function getJson<T>(url: string): Promise<T> {
  return handle<T>(await fetch(url))
}
async function postJson<T>(url: string, body: unknown): Promise<T> {
  return handle<T>(await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }))
}
async function handle<T>(res: Response): Promise<T> {
  const ct = res.headers.get('content-type') ?? ''
  const data = ct.includes('application/json') ? await res.json().catch(() => null) : null
  if (!res.ok) throw new Error((data && (data as { error?: string }).error) || `Request failed (${res.status})`)
  if (data == null) throw new Error('Unexpected response from the server.')
  return data as T
}
function asError(e: unknown): Error {
  return e instanceof Error ? e : new Error("We couldn't retrieve live data right now. Please try again later.")
}
