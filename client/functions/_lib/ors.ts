import type { RouteDataDto } from '../../src/engine/sampleData'
import { resolveAirport } from '../../src/engine/sampleData'

export interface OrsEnv { ORS_API_KEY?: string }

export const hasOrs = (env: OrsEnv): boolean => !!env.ORS_API_KEY

/** OpenRouteService driving directions → RouteDataDto. Returns null if we lack coordinates. */
export async function getRoute(origin: string, destination: string, env: OrsEnv): Promise<RouteDataDto | null> {
  const o = resolveAirport(origin)
  const d = resolveAirport(destination)
  if ((o.lat === 0 && o.lon === 0) || (d.lat === 0 && d.lon === 0)) return null // unknown coords

  const res = await fetch('https://api.openrouteservice.org/v2/directions/driving-car/geojson', {
    method: 'POST',
    headers: { 'content-type': 'application/json', Authorization: env.ORS_API_KEY! },
    body: JSON.stringify({ coordinates: [[o.lon, o.lat], [d.lon, d.lat]] }),
  })
  if (!res.ok) throw new Error(`ors ${res.status}`)

  const body = (await res.json()) as OrsResponse
  const feat = body.features?.[0]
  if (!feat) return null

  const summary = feat.properties.summary
  const coords = feat.geometry.coordinates
  const path = downsample(coords, 60).map(([lon, lat]) => ({ lat, lon }))

  return {
    routeName: 'Fastest route',
    distanceMiles: Math.round(summary.distance / 1609.344),
    driveMinutes: Math.round(summary.duration / 60),
    originLabel: o.city,
    destinationLabel: d.city,
    origin: { lat: o.lat, lon: o.lon },
    destination: { lat: d.lat, lon: d.lon },
    path,
    overnightStops: [], // real routing doesn't supply rest stops; kept empty for now
  }
}

function downsample<T>(arr: T[], max: number): T[] {
  if (arr.length <= max) return arr
  const step = Math.ceil(arr.length / max)
  const out: T[] = []
  for (let i = 0; i < arr.length; i += step) out.push(arr[i])
  const last = arr[arr.length - 1]
  if (out[out.length - 1] !== last) out.push(last)
  return out
}

interface OrsResponse {
  features?: {
    properties: { summary: { distance: number; duration: number } }
    geometry: { coordinates: [number, number][] }
  }[]
}
