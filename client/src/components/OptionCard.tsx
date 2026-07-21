import type { TravelOption } from '../types'
import { money, duration, clock } from '../format'
import { Star, Plane, TrendUp, Badges } from './Badges'

export function OptionCard({ option, onSelect }: { option: TravelOption; onSelect: () => void }) {
  const f = option.flight
  const first = f?.segments[0]
  const last = f?.segments[f.segments.length - 1]
  const dep = first ? clock(first.departure) : { time: '', ampm: '' }
  const arr = last ? clock(last.arrival) : { time: '', ampm: '' }
  const fromCode = first?.from.code ?? ''
  const toCode = last?.to.code ?? ''
  const stops = option.stops
  const feature = option.badges.includes('Best value')

  return (
    <article className={'ocard' + (feature ? ' feature' : '')} onClick={onSelect}>
      <div className="ocard-main">
        <div className="ocard-badges"><Badges option={option} /></div>

        <div className="airline">
          <span className="al-logo" style={{ background: option.providerColor }}>{option.providerCode}</span>
          <div>
            <div className="al-name">{option.provider}</div>
            <div className="al-sub">{first?.flightNumber} · {first?.aircraft}</div>
          </div>
          {option.rating > 0 && (
            <span className="stars"><Star style={{ width: 14, height: 14 }} />{option.rating.toFixed(1)}</span>
          )}
        </div>

        <div className="routeline">
          <div className="rl-end">
            <div className="rl-time num">{dep.time}<span style={{ fontSize: '.8rem' }}>{dep.ampm}</span></div>
            <div className="rl-code">{fromCode}</div>
          </div>
          <div className="rl-mid">
            <div className="rl-dur num">{duration(option.durationMinutes)}</div>
            <div className="rl-bar">
              {stops > 0 && <span className="rl-stop" style={{ left: '44%' }} />}
              <span className="rl-plane"><Plane style={{ width: 15, height: 15 }} /></span>
            </div>
            <div className={'rl-stopn ' + (stops === 0 ? 'nonstop' : 'stops')}>
              {stops === 0 ? 'Nonstop' : `${stops} stop${stops > 1 ? 's' : ''}`}
            </div>
          </div>
          <div className="rl-end">
            <div className="rl-time num">{arr.time}<span style={{ fontSize: '.8rem' }}>{arr.ampm}</span></div>
            <div className="rl-code">{toCode}</div>
          </div>
        </div>
      </div>

      <div className="ocard-price">
        <div className="price-amt num">{money(option.price)}</div>
        <div className="price-sub">round trip</div>
        {option.savingsVsAverage > 0 ? (
          <div className="save-tag"><TrendUp style={{ width: 13, height: 13 }} />{money(option.savingsVsAverage)} below average</div>
        ) : (
          <div className="save-tag" style={{ color: 'var(--ink-3)' }}>near average</div>
        )}
        <div className="matchbar">
          <span className="mb"><i style={{ width: option.score + '%' }} /></span>
          <span className="ml num">{option.score}</span>
        </div>
      </div>
    </article>
  )
}
