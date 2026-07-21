import airportsJson from './data/airports-full.json'
import type { Airport } from '../types'

// Real airport reference data (OurAirports, public domain): IATA code + coordinates for
// autocomplete and for placing origin/destination/stops on the map for ANY route.

export interface AirportRow {
  code: string
  name: string
  city: string
  country: string
  lat: number
  lon: number
}

const rows = airportsJson as AirportRow[]
const byCode = new Map<string, AirportRow>()
for (const a of rows) byCode.set(a.code.toUpperCase(), a)

export function airportByCode(code: string): Airport | null {
  const a = byCode.get(code.trim().toUpperCase())
  return a ? { code: a.code, name: a.name, city: a.city || a.code, lat: a.lat, lon: a.lon } : null
}

/** Always returns something (placeholder at 0,0 for unknown codes so callers can detect it). */
export function resolveAirport(code: string): Airport {
  return airportByCode(code) ?? { code: code.trim().toUpperCase(), name: code, city: code, lat: 0, lon: 0 }
}

/** Ranked type-ahead search over code, city, and name. */
export function searchAirports(query: string, limit = 8): AirportRow[] {
  const q = query.trim().toLowerCase()
  if (q.length < 2) return []
  const scored: { s: number; a: AirportRow }[] = []
  for (const a of rows) {
    const code = a.code.toLowerCase()
    const city = (a.city || '').toLowerCase()
    const name = a.name.toLowerCase()
    let s = -1
    if (code === q) s = 100
    else if (code.startsWith(q)) s = 90
    else if (city === q) s = 80
    else if (city.startsWith(q)) s = 70
    else if (city.includes(q)) s = 45
    else if (name.includes(q)) s = 25
    if (s >= 0) scored.push({ s, a })
  }
  scored.sort((x, y) => y.s - x.s)
  return scored.slice(0, limit).map((x) => x.a)
}
