import type { TripQuery, TripSearchResponse, VehicleSpec } from './types'
import { planTrip } from './engine/planner'
import { FunctionsProvider } from './engine/functionsProvider'

// The comparison engine (ranking, car math) runs in the browser. The provider is the
// data seam: FunctionsProvider calls the Cloudflare Functions that hold the real API
// keys, and transparently falls back to bundled sample data when a function/key is
// unavailable (e.g. local Vite dev, or before you've added a key).
const provider = new FunctionsProvider()

export async function searchTrips(query: TripQuery): Promise<TripSearchResponse> {
  return planTrip(query, provider)
}

export async function getVehicles(): Promise<VehicleSpec[]> {
  return provider.getVehicles()
}
