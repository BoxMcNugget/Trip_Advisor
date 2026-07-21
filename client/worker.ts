// Cloudflare Worker entry (Workers + static assets model).
// Routes /api/* to the same handlers used as Pages Functions, and serves the built
// React site (dist) for everything else via the ASSETS binding.
import { onRequestPost as flights } from './functions/api/flights'
import { onRequestGet as route } from './functions/api/route'
import { onRequestGet as gas } from './functions/api/gas'
import { onRequestGet as vehicle } from './functions/api/vehicle'
import { onRequestGet as hotels } from './functions/api/hotels'
import { onRequestGet as things } from './functions/api/things'
import { onRequestGet as advisory } from './functions/api/advisory'

interface Env {
  ASSETS: { fetch: (request: Request) => Promise<Response> }
  SERPAPI_KEY?: string
  ORS_API_KEY?: string
  EIA_API_KEY?: string
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)

    if (url.pathname === '/api/flights' && request.method === 'POST') return flights({ request, env })
    if (url.pathname === '/api/route' && request.method === 'GET') return route({ request, env })
    if (url.pathname === '/api/gas' && request.method === 'GET') return gas({ request, env })
    if (url.pathname === '/api/vehicle' && request.method === 'GET') return vehicle({ request })
    if (url.pathname === '/api/hotels' && request.method === 'GET') return hotels({ request, env })
    if (url.pathname === '/api/things' && request.method === 'GET') return things({ request, env })
    if (url.pathname === '/api/advisory' && request.method === 'GET') return advisory({ request })

    // Everything else: serve the static site.
    return env.ASSETS.fetch(request)
  },
}
