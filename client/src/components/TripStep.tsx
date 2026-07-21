import { useMemo } from 'react'
import type { TripQuery, TravelMode, CabinClass, VehicleSpec } from '../types'
import { shortDate, year as yearOf } from '../format'
import { Plane, Car, Boat, Search, Swap, Shield, TrendUp, Power } from '../icons'

interface Props {
  query: TripQuery
  setQuery: (q: TripQuery) => void
  mode: TravelMode
  setMode: (m: TravelMode) => void
  vehicles: VehicleSpec[]
  onSubmit: () => void
}

const cabins: CabinClass[] = ['Economy', 'PremiumEconomy', 'Business', 'First']
const cabinLabel: Record<CabinClass, string> = {
  Economy: 'Economy', PremiumEconomy: 'Premium economy', Business: 'Business', First: 'First',
}

export function TripStep({ query, setQuery, mode, setMode, vehicles, onSubmit }: Props) {
  const v = query.vehicle ?? { year: 2019, make: 'Honda', model: 'Civic' }

  const years = useMemo(() => [...new Set(vehicles.map((x) => x.year))].sort((a, b) => b - a), [vehicles])
  const makes = useMemo(() => [...new Set(vehicles.filter((x) => x.year === v.year).map((x) => x.make))], [vehicles, v.year])
  const models = useMemo(() => vehicles.filter((x) => x.year === v.year && x.make === v.make).map((x) => x.model), [vehicles, v.year, v.make])

  const set = (patch: Partial<TripQuery>) => setQuery({ ...query, ...patch })

  const pickYear = (yr: number) => {
    const mk = vehicles.find((x) => x.year === yr)?.make ?? v.make
    const md = vehicles.find((x) => x.year === yr && x.make === mk)?.model ?? ''
    set({ vehicle: { year: yr, make: mk, model: md } })
  }
  const pickMake = (mk: string) => {
    const md = vehicles.find((x) => x.year === v.year && x.make === mk)?.model ?? ''
    set({ vehicle: { year: v.year, make: mk, model: md } })
  }
  const pickModel = (md: string) => set({ vehicle: { year: v.year, make: v.make, model: md } })

  const swap = () => set({ origin: query.destination, destination: query.origin })

  return (
    <section className="screen active">
      <div className="trip-hero">
        <div className="wrap trip-grid">
          <div>
            <div className="eyebrow">Step 1 · Start your trip</div>
            <h1>Where are you <span className="swash">headed?</span></h1>
            <p className="lede">
              Tell us your starting point and destination. Milepost compares every way to get there —
              flights and driving — then ranks them by real value.
            </p>
            <div className="trustrow">
              <div className="trust"><Shield style={{ width: 18, height: 18 }} />Reputable sources only</div>
              <div className="trust"><TrendUp style={{ width: 18, height: 18, color: 'var(--positive)' }} />Transparent ranking</div>
              <div className="trust"><Power style={{ width: 18, height: 18 }} />No hidden markups</div>
            </div>
          </div>

          <div className="searchcard">
            <div className="searchcard-top">
              <div className={'modepill' + (mode === 'Flight' ? ' on' : '')} onClick={() => setMode('Flight')}>
                <Plane style={{ width: 16, height: 16 }} />Flights
              </div>
              <div className={'modepill' + (mode === 'Car' ? ' on' : '')} onClick={() => setMode('Car')}>
                <Car style={{ width: 16, height: 16 }} />Car
              </div>
              <div className="modepill" style={{ opacity: 0.5, cursor: 'not-allowed' }}>
                <Boat style={{ width: 16, height: 16 }} />Boat · soon
              </div>
            </div>

            <div className="searchcard-body">
              <div className="fieldrow places">
                <div className="field">
                  <label>From</label>
                  <input value={query.origin} onChange={(e) => set({ origin: e.target.value.toUpperCase() })} maxLength={4} aria-label="Origin" />
                </div>
                <div className="swapbtn" onClick={swap} title="Swap"><Swap style={{ width: 15, height: 15 }} /></div>
                <div className="field">
                  <label>To</label>
                  <input value={query.destination} onChange={(e) => set({ destination: e.target.value.toUpperCase() })} maxLength={4} aria-label="Destination" />
                </div>
              </div>

              <div className="fieldrow" style={{ marginTop: 10 }}>
                <div className="field">
                  <label>Depart</label>
                  <input type="date" value={query.departDate ?? ''} onChange={(e) => set({ departDate: e.target.value })} />
                </div>
                <div className="field">
                  <label>Return</label>
                  <input type="date" value={query.returnDate ?? ''} onChange={(e) => set({ returnDate: e.target.value })} />
                </div>
              </div>

              <div className="fieldrow" style={{ marginTop: 10 }}>
                <div className="field">
                  <label>Travelers</label>
                  <input type="number" min={1} max={9} value={query.travelers} onChange={(e) => set({ travelers: Math.max(1, Number(e.target.value) || 1) })} />
                </div>
                {mode === 'Flight' ? (
                  <div className="field">
                    <label>Cabin</label>
                    <select value={query.cabin} onChange={(e) => set({ cabin: e.target.value as CabinClass })}>
                      {cabins.map((c) => <option key={c} value={c}>{cabinLabel[c]}</option>)}
                    </select>
                  </div>
                ) : (
                  <div className="field">
                    <label>Your car</label>
                    <div style={{ display: 'flex', gap: 6, marginTop: 3 }}>
                      <select value={v.year} onChange={(e) => pickYear(Number(e.target.value))} style={{ flex: '0 0 auto' }}>
                        {years.map((y) => <option key={y} value={y}>{y}</option>)}
                      </select>
                      <select value={v.make} onChange={(e) => pickMake(e.target.value)}>
                        {makes.map((mk) => <option key={mk} value={mk}>{mk}</option>)}
                      </select>
                      <select value={v.model} onChange={(e) => pickModel(e.target.value)}>
                        {models.map((md) => <option key={md} value={md}>{md}</option>)}
                      </select>
                    </div>
                  </div>
                )}
              </div>

              <button className="btn btn-accent" onClick={onSubmit}>
                <Search style={{ width: 18, height: 18 }} />Find the best options
              </button>
              <div className="microline">
                {shortDate(query.departDate)} {query.returnDate ? `→ ${shortDate(query.returnDate)}` : ''} · {yearOf(query.departDate)} · free, no account needed
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
