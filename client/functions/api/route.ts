import { json } from '../_lib/util'
import { hasOrs, getRoute, type OrsEnv } from '../_lib/ors'

// GET /api/route?origin=ORD&destination=DEN — driving route via OpenRouteService.
// Returns an error (never sample data) when the key is missing or routing fails.
export const onRequestGet = async (ctx: { request: Request; env: OrsEnv }): Promise<Response> => {
  const url = new URL(ctx.request.url)
  const origin = url.searchParams.get('origin') ?? ''
  const destination = url.searchParams.get('destination') ?? ''

  if (!hasOrs(ctx.env)) {
    return json({ error: "Driving routes aren't configured yet (missing ORS_API_KEY)." }, 503)
  }
  try {
    const route = await getRoute(origin, destination, ctx.env)
    if (!route) return json({ error: "We couldn't find a driving route for this trip." }, 404)
    return json(route)
  } catch {
    return json({ error: "We couldn't reach the routing service. Please try again later." }, 502)
  }
}
