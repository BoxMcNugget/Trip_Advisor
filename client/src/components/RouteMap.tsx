import type { RouteInfo } from '../types'
import { Plane, Car } from '../icons'

const W = 640
const H = 300
const PAD = 84

interface Pt { x: number; y: number }

/**
 * Projects the route's real coordinates into the SVG viewbox and draws either a
 * flight arc (great-circle style) or the driving path. Placeholder for the live
 * Mapbox/MapLibre map that replaces this in Phase 4.
 */
export function RouteMap({ route }: { route: RouteInfo }) {
  const isCar = route.mode === 'Car'
  const geo = route.path && route.path.length > 1 ? route.path : [route.origin, route.destination]

  const lons = geo.map((p) => p.lon)
  const lats = geo.map((p) => p.lat)
  const minLon = Math.min(...lons), maxLon = Math.max(...lons)
  const minLat = Math.min(...lats), maxLat = Math.max(...lats)
  const spanLon = Math.max(0.5, maxLon - minLon)
  const spanLat = Math.max(0.5, maxLat - minLat)

  const X = (lon: number) => PAD + ((lon - minLon) / spanLon) * (W - 2 * PAD)
  const Y = (lat: number) => PAD + ((maxLat - lat) / spanLat) * (H - 2 * PAD)

  const o: Pt = { x: X(route.origin.lon), y: Y(route.origin.lat) }
  const d: Pt = { x: X(route.destination.lon), y: Y(route.destination.lat) }

  // Flight arc control point + plane position (quadratic Bézier at t=0.5).
  const ctrl: Pt = { x: (o.x + d.x) / 2, y: Math.min(o.y, d.y) - 66 }
  const arcPath = `M${o.x} ${o.y} Q${ctrl.x} ${ctrl.y} ${d.x} ${d.y}`
  const plane: Pt = { x: 0.25 * o.x + 0.5 * ctrl.x + 0.25 * d.x, y: 0.25 * o.y + 0.5 * ctrl.y + 0.25 * d.y }
  const angle = (Math.atan2(d.y - o.y, d.x - o.x) * 180) / Math.PI

  const drivePath = geo.map((p, i) => `${i ? 'L' : 'M'}${X(p.lon).toFixed(1)} ${Y(p.lat).toFixed(1)}`).join(' ')
  const driveMid = geo[Math.floor(geo.length / 2)]

  return (
    <div className="mapwrap">
      <svg className="mapsvg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Route map from ${route.originLabel} to ${route.destinationLabel}`}>
        <defs>
          <linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" style={{ stopColor: 'var(--info-soft)' }} />
            <stop offset="1" style={{ stopColor: 'var(--surface-2)' }} />
          </linearGradient>
        </defs>
        <rect x="0" y="0" width={W} height={H} fill="url(#water)" />
        {/* decorative landmass + graticule */}
        <path d="M40 120 C110 70 210 60 300 95 C360 118 470 90 560 130 C610 152 640 150 640 150 L640 300 L0 300 L0 160 C0 160 8 138 40 120 Z" style={{ fill: 'var(--line-2)' }} opacity=".8" />
        <path d="M120 210 C220 180 320 205 430 185 C500 172 560 195 640 190 L640 300 L60 300 C60 300 60 240 120 210 Z" style={{ fill: 'var(--line)' }} opacity=".55" />
        <g style={{ stroke: 'var(--ink-3)' }} strokeWidth="1" opacity=".16">
          <line x1="0" y1="80" x2={W} y2="80" /><line x1="0" y1="150" x2={W} y2="150" /><line x1="0" y1="220" x2={W} y2="220" />
          <line x1="160" y1="0" x2="160" y2={H} /><line x1="320" y1="0" x2="320" y2={H} /><line x1="480" y1="0" x2="480" y2={H} />
        </g>

        {isCar ? (
          <>
            <path d={drivePath} style={{ fill: 'none', stroke: 'var(--accent)' }} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" className="routearc" />
            <g transform={`translate(${X(driveMid.lon)},${Y(driveMid.lat)})`}>
              <Car style={{ stroke: 'var(--accent)' }} width={22} height={22} x={-11} y={-11} />
            </g>
          </>
        ) : (
          <>
            <path d={arcPath} style={{ fill: 'none', stroke: 'var(--accent)' }} strokeWidth="3" strokeLinecap="round" className="routearc" />
            <g transform={`translate(${plane.x},${plane.y}) rotate(${angle})`}>
              <Plane style={{ fill: 'var(--accent)' }} width={22} height={22} x={-11} y={-11} />
            </g>
          </>
        )}

        <MapPin p={o} label={route.originLabel} role="origin" color="var(--brand)" />
        <MapPin p={d} label={route.destinationLabel} role="destination" color="var(--accent)" />
      </svg>
      <div className="map-attrib">Map preview · live interactive map in the app</div>
    </div>
  )
}

function MapPin({ p, label, role, color }: { p: Pt; label: string; role: string; color: string }) {
  const boxW = Math.max(84, label.length * 7 + 26)
  const bx = Math.min(Math.max(p.x - boxW / 2, 8), W - boxW - 8)
  const by = p.y - 46
  return (
    <g>
      <circle cx={p.x} cy={p.y} r={16} style={{ fill: color }} opacity=".14" />
      <circle cx={p.x} cy={p.y} r={6.5} style={{ fill: color, stroke: 'var(--surface)' }} strokeWidth="2.5" />
      <g transform={`translate(${bx},${by})`}>
        <rect x="0" y="0" width={boxW} height="34" rx="8" style={{ fill: 'var(--surface)', stroke: 'var(--line)' }} />
        <text x="12" y="15" fontSize="12" fontWeight="800" style={{ fill: 'var(--ink)' }}>{label}</text>
        <text x="12" y="27" fontSize="10" fontWeight="700" style={{ fill: 'var(--ink-3)' }}>{role}</text>
      </g>
    </g>
  )
}
