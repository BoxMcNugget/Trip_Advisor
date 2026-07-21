// Shared helpers for the Cloudflare Functions. Files/dirs starting with "_" are not
// routed by Pages, so this is a plain module, not an endpoint.

export const json = (data: unknown, status = 200): Response =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8' },
  })

/** ISO-8601 duration like "PT2H45M" (or "P1DT3H") → total minutes. */
export function isoDurationToMinutes(iso: string): number {
  const m = /P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?)?/.exec(iso)
  if (!m) return 0
  const days = Number(m[1] ?? 0)
  const hours = Number(m[2] ?? 0)
  const mins = Number(m[3] ?? 0)
  return days * 1440 + hours * 60 + mins
}

export const round2 = (n: number) => Math.round(n * 100) / 100

/** Brand colors for known airline codes (falls back to Milepost navy). */
export function airlineColor(code: string): string {
  const map: Record<string, string> = {
    UA: '#1a3d8f', AA: '#c8102e', DL: '#003268', WN: '#2f4a8c',
    F9: '#0b7d3e', NK: '#ffd200', B6: '#003876', AS: '#01426a',
  }
  return map[code] ?? '#16233B'
}
