import { json } from '../_lib/util'
import { getAdvisory } from '../_lib/advisory'

// GET /api/advisory?country=US — travel advisory from the U.S. State Department. No key needed.
export const onRequestGet = async (ctx: { request: Request }): Promise<Response> => {
  const url = new URL(ctx.request.url)
  const country = url.searchParams.get('country') ?? ''
  try {
    return json(await getAdvisory(country))
  } catch {
    return json({ error: 'Advisory lookup failed.' }, 502)
  }
}
