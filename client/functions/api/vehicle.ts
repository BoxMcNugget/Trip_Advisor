import { json } from '../_lib/util'
import { getYears, getMakes, getModels, getSpec } from '../_lib/epa'

// GET /api/vehicle?kind=years|makes|models|mpg — full car catalog + real MPG from the EPA.
// No key required (public API), so this works in production without any configuration.
export const onRequestGet = async (ctx: { request: Request }): Promise<Response> => {
  const url = new URL(ctx.request.url)
  const kind = url.searchParams.get('kind') ?? ''
  const year = url.searchParams.get('year') ?? ''
  const make = url.searchParams.get('make') ?? ''
  const model = url.searchParams.get('model') ?? ''

  try {
    switch (kind) {
      case 'years': return json(await getYears())
      case 'makes': return json(await getMakes(year))
      case 'models': return json(await getModels(year, make))
      case 'mpg': return json(await getSpec(year, make, model))
      default: return json({ error: 'Unknown vehicle query.' }, 400)
    }
  } catch {
    return json({ error: "We couldn't reach the EPA vehicle service. Please try again later." }, 502)
  }
}
