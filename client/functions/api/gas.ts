import { json } from '../_lib/util'
import { hasEia, getGasPrice, type EiaEnv } from '../_lib/eia'

// GET /api/gas — US average gas price via EIA. Returns an error (never sample data)
// when the key is missing or the service fails.
export const onRequestGet = async (ctx: { request: Request; env: EiaEnv }): Promise<Response> => {
  if (!hasEia(ctx.env)) {
    return json({ error: "Gas prices aren't configured yet (missing EIA_API_KEY)." }, 503)
  }
  try {
    return json({ pricePerGallon: await getGasPrice(ctx.env) })
  } catch {
    return json({ error: "We couldn't reach the gas-price service. Please try again later." }, 502)
  }
}
