import { SampleDataProvider } from '../../src/engine/providers'
import { json } from '../_lib/util'
import { hasEia, getGasPrice, type EiaEnv } from '../_lib/eia'

// GET /api/gas?route=ORD-DEN — US average gas price via EIA when key is set, else sample.
export const onRequestGet = async (ctx: { request: Request; env: EiaEnv }): Promise<Response> => {
  if (hasEia(ctx.env)) {
    try {
      const price = await getGasPrice(ctx.env)
      if (price > 0) return json({ pricePerGallon: price })
    } catch {
      // fall through to sample data
    }
  }

  const url = new URL(ctx.request.url)
  const route = url.searchParams.get('route') ?? ''
  const price = await new SampleDataProvider().getGasPrice(route)
  return json({ pricePerGallon: price })
}
