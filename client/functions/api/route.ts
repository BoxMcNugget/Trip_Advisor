import { SampleDataProvider } from '../../src/engine/providers'
import { json } from '../_lib/util'
import { hasOrs, getRoute, type OrsEnv } from '../_lib/ors'

// GET /api/route?origin=ORD&destination=DEN — driving route via OpenRouteService, else sample.
export const onRequestGet = async (ctx: { request: Request; env: OrsEnv }): Promise<Response> => {
  const url = new URL(ctx.request.url)
  const origin = url.searchParams.get('origin') ?? ''
  const destination = url.searchParams.get('destination') ?? ''

  if (hasOrs(ctx.env)) {
    try {
      const real = await getRoute(origin, destination, ctx.env)
      if (real) return json(real)
    } catch {
      // fall through to sample data
    }
  }

  const sample = await new SampleDataProvider().getDrivingRoute(origin, destination)
  return json(sample)
}
