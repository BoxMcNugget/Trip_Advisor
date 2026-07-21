import type { VehicleSpec } from '../../src/types'

// EPA fueleconomy.gov Web Services — free, no key. (No CORS headers, so it must be proxied
// through this function rather than called from the browser.)
const BASE = 'https://www.fueleconomy.gov/ws/rest'
const HEADERS = { Accept: 'application/json' }

interface MenuItem { text: string; value: string }

function menuValues(data: unknown): string[] {
  const m = (data as { menuItem?: MenuItem | MenuItem[] })?.menuItem
  const arr = Array.isArray(m) ? m : m ? [m] : []
  return arr.map((i) => i.value)
}
function menuItems(data: unknown): MenuItem[] {
  const m = (data as { menuItem?: MenuItem | MenuItem[] })?.menuItem
  return Array.isArray(m) ? m : m ? [m] : []
}

async function get(path: string): Promise<unknown> {
  const res = await fetch(`${BASE}${path}`, { headers: HEADERS })
  if (!res.ok) throw new Error(`epa ${res.status}`)
  return res.json()
}

export async function getYears(): Promise<string[]> {
  return menuValues(await get('/vehicle/menu/year')).sort((a, b) => Number(b) - Number(a))
}

export async function getMakes(year: string): Promise<string[]> {
  return menuValues(await get(`/vehicle/menu/make?year=${encodeURIComponent(year)}`))
}

export async function getModels(year: string, make: string): Promise<string[]> {
  return menuValues(await get(`/vehicle/menu/model?year=${encodeURIComponent(year)}&make=${encodeURIComponent(make)}`))
}

/** Resolves a real MPG spec for a year/make/model (uses the model's first trim). */
export async function getSpec(year: string, make: string, model: string): Promise<VehicleSpec> {
  const options = menuItems(await get(
    `/vehicle/menu/options?year=${encodeURIComponent(year)}&make=${encodeURIComponent(make)}&model=${encodeURIComponent(model)}`,
  ))
  if (options.length === 0) throw new Error('epa: no trims')

  const v = (await get(`/vehicle/${options[0].value}`)) as Record<string, unknown>
  const num = (k: string) => Number(v[k]) || 0
  const fuelType = String(v.fuelType ?? '').toLowerCase()
  const isEv = fuelType.includes('electric') && !fuelType.includes('hybrid')
  const combined = isEv ? (num('combE') || num('comb08')) : num('comb08')

  return {
    year: Number(year),
    make,
    model,
    trim: options[0].text ?? '',
    combinedMpg: combined,
    cityMpg: isEv ? (num('cityE') || num('city08')) : num('city08'),
    highwayMpg: isEv ? (num('highwayE') || num('highway08')) : num('highway08'),
    tankGallons: isEv ? 0 : 14, // EPA doesn't provide tank size; estimate for fill-up count
  }
}
