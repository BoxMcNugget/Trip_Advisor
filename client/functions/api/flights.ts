import type { TripQuery } from '../../src/types'
import { SampleDataProvider } from '../../src/engine/providers'
import { json } from '../_lib/util'
import { hasSerp, searchFlights, type SerpEnv } from '../_lib/serpapi'

// POST /api/flights — real flight offers via SerpApi (Google Flights) when SERPAPI_KEY is set,
// otherwise bundled sample data.
export const onRequestPost = async (ctx: { request: Request; env: SerpEnv }): Promise<Response> => {
  const query = (await ctx.request.json()) as TripQuery

  if (hasSerp(ctx.env)) {
    try {
      const real = await searchFlights(query, ctx.env)
      if (real.length > 0) return json(real)
    } catch {
      // fall through to sample data
    }
  }

  const sample = await new SampleDataProvider().getFlights(query)
  return json(sample)
}
