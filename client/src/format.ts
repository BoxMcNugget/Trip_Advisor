// Small display helpers shared across the UI.

export const money = (n: number, cents = false): string =>
  '$' + n.toLocaleString('en-US', {
    minimumFractionDigits: cents ? 2 : 0,
    maximumFractionDigits: cents ? 2 : 0,
  })

export const duration = (minutes: number): string => {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return h > 0 ? `${h}h ${m}m` : `${m}m`
}

export const hours = (minutes: number): string => `${(minutes / 60).toFixed(1)}h`

/** "2026-08-14T07:05:00" -> { time: "7:05", ampm: "AM" } */
export const clock = (iso: string): { time: string; ampm: string } => {
  const d = new Date(iso)
  let h = d.getHours()
  const m = d.getMinutes()
  const ampm = h >= 12 ? 'PM' : 'AM'
  h = h % 12 || 12
  return { time: `${h}:${m.toString().padStart(2, '0')}`, ampm }
}

/** "2026-08-14" -> "Fri, Aug 14" */
export const shortDate = (iso?: string | null): string => {
  if (!iso) return ''
  const d = new Date(iso + (iso.length === 10 ? 'T00:00:00' : ''))
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
}

export const year = (iso?: string | null): string =>
  iso ? new Date(iso + 'T00:00:00').getFullYear().toString() : ''
