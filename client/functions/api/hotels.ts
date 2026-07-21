import { json } from '../_lib/util'
import { searchHotels, type SerpEnv } from '../_lib/places'

// GET /api/hotels?city=&checkIn=&checkOut= — real hotels via SerpApi Google Hotels.
export const onRequestGet = async (ctx: { request: Request; env: SerpEnv }): Promise<Response> => {
  const url = new URL(ctx.request.url)
  const city = url.searchParams.get('city') ?? ''
  const checkIn = url.searchParams.get('checkIn') ?? ''
  const checkOut = url.searchParams.get('checkOut') ?? ''

  if (!ctx.env.SERPAPI_KEY) return json({ error: 'Hotels need SERPAPI_KEY.' }, 503)
  if (!city || !checkIn || !checkOut) return json({ error: 'Missing city or dates.' }, 400)
  try {
    return json(await searchHotels(city, checkIn, checkOut, ctx.env))
  } catch {
    return json({ error: 'Hotels are unavailable right now.' }, 502)
  }
}
