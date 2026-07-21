import type { TripQuery } from '../../src/types'
import { json } from '../_lib/util'
import { hasSerp, searchFlights, type SerpEnv } from '../_lib/serpapi'

// POST /api/flights — real flight offers via SerpApi. Returns an error (never sample data)
// when the key is missing or the provider fails, so the UI can tell the user honestly.
export const onRequestPost = async (ctx: { request: Request; env: SerpEnv }): Promise<Response> => {
  const query = (await ctx.request.json()) as TripQuery

  if (!hasSerp(ctx.env)) {
    return json({ error: "Flight search isn't configured yet (missing SERPAPI_KEY)." }, 503)
  }
  try {
    return json(await searchFlights(query, ctx.env))
  } catch {
    return json({ error: "We couldn't reach the flight service. Please try again later." }, 502)
  }
}
