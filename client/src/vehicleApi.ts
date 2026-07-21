import { sample } from './engine/sampleData'

// Fetches the car catalog from the EPA (via /api/vehicle). In local `vite dev` (no functions)
// it falls back to the small bundled vehicle list so the picker still works while building.

const DEV = import.meta.env.DEV
const uniq = (a: string[]) => [...new Set(a)]

async function jget<T>(url: string): Promise<T> {
  const r = await fetch(url)
  if (!r.ok) throw new Error(String(r.status))
  return r.json()
}

export async function getYears(): Promise<string[]> {
  try {
    return await jget<string[]>('/api/vehicle?kind=years')
  } catch {
    if (DEV) return uniq(sample.vehicles.map((v) => String(v.year))).sort((a, b) => Number(b) - Number(a))
    return []
  }
}

export async function getMakes(year: string): Promise<string[]> {
  try {
    return await jget<string[]>(`/api/vehicle?kind=makes&year=${encodeURIComponent(year)}`)
  } catch {
    if (DEV) return uniq(sample.vehicles.filter((v) => String(v.year) === year).map((v) => v.make))
    return []
  }
}

export async function getModels(year: string, make: string): Promise<string[]> {
  try {
    return await jget<string[]>(`/api/vehicle?kind=models&year=${encodeURIComponent(year)}&make=${encodeURIComponent(make)}`)
  } catch {
    if (DEV) return sample.vehicles.filter((v) => String(v.year) === year && v.make === make).map((v) => v.model)
    return []
  }
}
