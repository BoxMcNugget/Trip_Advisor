import type { PriceInsights, PricePoint } from '../types'
import { money } from '../format'

// Google Flights price insights (from SerpApi): whether the current price is low/typical/high,
// the typical range for the route, and a price-history sparkline — with a date-flexibility tip.
export function PriceInsightsBar({ insights }: { insights: PriceInsights }) {
  const level = (insights.priceLevel ?? 'typical').toLowerCase()
  const info =
    level === 'low'
      ? { label: 'Low price', cls: 'pi-low', rec: 'Prices are lower than usual right now — a good time to book.' }
      : level === 'high'
        ? { label: 'High price', cls: 'pi-high', rec: 'Prices are higher than usual. Try shifting your dates a week or two, or a different month, to save.' }
        : { label: 'Typical price', cls: 'pi-typ', rec: 'Prices are about average for this route. Flexible dates — midweek or a few weeks out — often cost less.' }

  return (
    <div className="pi-bar">
      <div className="pi-left">
        <div className="pi-head">
          <span className={'pi-badge ' + info.cls}>{info.label}</span>
          {insights.typicalRange && (
            <span className="pi-range num">Typical: {money(insights.typicalRange[0])}–{money(insights.typicalRange[1])}</span>
          )}
        </div>
        <div className="pi-rec">{info.rec}</div>
      </div>
      {insights.history.length > 1 && <Sparkline points={insights.history} />}
    </div>
  )
}

function Sparkline({ points }: { points: PricePoint[] }) {
  const W = 240, H = 60, pad = 6
  const prices = points.map((p) => p.price)
  const min = Math.min(...prices)
  const max = Math.max(...prices)
  const span = Math.max(1, max - min)
  const X = (i: number) => pad + (i / (points.length - 1)) * (W - 2 * pad)
  const Y = (p: number) => pad + (1 - (p - min) / span) * (H - 2 * pad)
  const line = points.map((p, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(p.price).toFixed(1)}`).join(' ')
  const area = `${line} L${X(points.length - 1).toFixed(1)} ${H - pad} L${X(0).toFixed(1)} ${H - pad} Z`
  const last = points[points.length - 1]

  return (
    <div className="pi-spark-wrap">
      <svg className="pi-spark" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label="Price history">
        <path d={area} style={{ fill: 'var(--accent)' }} opacity="0.12" />
        <path d={line} style={{ fill: 'none', stroke: 'var(--accent)' }} strokeWidth="2" strokeLinejoin="round" />
        <circle cx={X(points.length - 1)} cy={Y(last.price)} r="3.2" style={{ fill: 'var(--accent)' }} />
      </svg>
      <div className="pi-spark-lbl">Price trend · last {points.length} days</div>
    </div>
  )
}
