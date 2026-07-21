import { json } from '../_lib/util'
import { searchThings, type SerpEnv } from '../_lib/places'

// GET /api/things?city= — real "things to do" via SerpApi (Google top sights).
export const onRequestGet = async (ctx: { request: Request; env: SerpEnv }): Promise<Response> => {
  const url = new URL(ctx.request.url)
  const city = url.searchParams.get('city') ?? ''

  if (!ctx.env.SERPAPI_KEY) return json({ error: 'Things to do need SERPAPI_KEY.' }, 503)
  if (!city) return json({ error: 'Missing city.' }, 400)
  try {
    return json(await searchThings(city, ctx.env))
  } catch {
    return json({ error: 'Things to do are unavailable right now.' }, 502)
  }
}
