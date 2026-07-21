export interface EiaEnv { EIA_API_KEY?: string }

export const hasEia = (env: EiaEnv): boolean => !!env.EIA_API_KEY

/** U.S. weekly average regular gasoline price ($/gal) from the EIA. Throws on failure. */
export async function getGasPrice(env: EiaEnv): Promise<number> {
  const url =
    'https://api.eia.gov/v2/petroleum/pri/gnd/data/' +
    `?api_key=${env.EIA_API_KEY}` +
    '&frequency=weekly&data[0]=value' +
    '&facets[duoarea][]=NUS' +   // U.S. national average
    '&facets[product][]=EPMR' +  // regular gasoline
    '&sort[0][column]=period&sort[0][direction]=desc&length=1'

  const res = await fetch(url)
  if (!res.ok) throw new Error(`eia ${res.status}`)

  const body = (await res.json()) as { response?: { data?: { value?: number | string }[] } }
  const raw = body.response?.data?.[0]?.value
  const n = Number(raw)
  if (!isFinite(n) || n <= 0) throw new Error('eia: no usable price')
  return n
}
