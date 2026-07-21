// Real hotels and "things to do" via SerpApi (Google Hotels + Google top-sights) — uses the
// same SERPAPI_KEY as flights, so no extra signup.

export interface SerpEnv { SERPAPI_KEY?: string }

export interface HotelResult {
  name: string
  pricePerNight: number | null
  rating: number | null
  reviews: number | null
  type: string
  thumbnail: string | null
}

export interface ThingResult {
  title: string
  description: string
  rating: number | null
  reviews: number | null
  thumbnail: string | null
}

export async function searchHotels(city: string, checkIn: string, checkOut: string, env: SerpEnv): Promise<HotelResult[]> {
  const params = new URLSearchParams({
    engine: 'google_hotels',
    q: `hotels in ${city}`,
    check_in_date: checkIn,
    check_out_date: checkOut,
    adults: '2',
    currency: 'USD',
    hl: 'en',
    api_key: env.SERPAPI_KEY!,
  })
  const res = await fetch(`https://serpapi.com/search.json?${params.toString()}`)
  if (!res.ok) throw new Error(`serpapi hotels ${res.status}`)
  const body = (await res.json()) as { properties?: SerpHotel[]; error?: string }
  if (body.error) throw new Error(body.error)

  return (body.properties ?? [])
    .filter((p) => p.name)
    .slice(0, 4)
    .map((p) => ({
      name: p.name,
      pricePerNight: p.rate_per_night?.extracted_lowest ?? p.total_rate?.extracted_lowest ?? null,
      rating: p.overall_rating ?? null,
      reviews: p.reviews ?? null,
      type: p.type ?? 'Hotel',
      thumbnail: p.images?.[0]?.thumbnail ?? null,
    }))
}

export async function searchThings(city: string, env: SerpEnv): Promise<ThingResult[]> {
  const params = new URLSearchParams({
    engine: 'google',
    q: `top things to do in ${city}`,
    hl: 'en',
    api_key: env.SERPAPI_KEY!,
  })
  const res = await fetch(`https://serpapi.com/search.json?${params.toString()}`)
  if (!res.ok) throw new Error(`serpapi things ${res.status}`)
  const body = (await res.json()) as { top_sights?: { sights?: SerpSight[] }; error?: string }
  if (body.error) throw new Error(body.error)

  return (body.top_sights?.sights ?? [])
    .slice(0, 5)
    .map((s) => ({
      title: s.title,
      description: s.description ?? '',
      rating: s.rating ?? null,
      reviews: s.reviews ?? null,
      thumbnail: s.thumbnail ?? null,
    }))
}

interface SerpHotel {
  name: string
  type?: string
  rate_per_night?: { extracted_lowest?: number }
  total_rate?: { extracted_lowest?: number }
  overall_rating?: number
  reviews?: number
  images?: { thumbnail?: string }[]
}
interface SerpSight {
  title: string
  description?: string
  rating?: number
  reviews?: number
  thumbnail?: string
}
