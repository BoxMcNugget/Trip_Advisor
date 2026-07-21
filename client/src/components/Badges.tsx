import type { TravelOption } from '../types'
import { Star, Coins, Bolt } from '../icons'

export { Star, TrendUp, Plane } from '../icons'

const scored: Record<string, { cls: string; Icon: typeof Star }> = {
  'Best value': { cls: 'badge-best', Icon: Star },
  Cheapest: { cls: 'badge-cheap', Icon: Coins },
  Fastest: { cls: 'badge-fast', Icon: Bolt },
}

/** Renders an option's scored badges (Best value / Cheapest / Fastest) then its soft highlights. */
export function Badges({ option }: { option: TravelOption }) {
  return (
    <>
      {option.badges.map((b) => {
        const s = scored[b]
        if (!s) return <span key={b} className="badge badge-soft">{b}</span>
        const { cls, Icon } = s
        return (
          <span key={b} className={'badge ' + cls}>
            <Icon style={{ width: 12, height: 12 }} />{b}
          </span>
        )
      })}
      {option.highlights.map((h) => (
        <span key={h} className="badge badge-soft">{h}</span>
      ))}
    </>
  )
}
