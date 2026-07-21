import { useEffect, useState } from 'react'
import type { TripQuery, TravelMode, CabinClass } from '../types'
import { shortDate, year as yearOf } from '../format'
import { getYears, getMakes, getModels } from '../vehicleApi'
import { AirportInput } from './AirportInput'
import { Plane, Car, Boat, Search, Swap, Shield, TrendUp, Power, ChevronDown } from '../icons'

interface Props {
  query: TripQuery
  setQuery: (q: TripQuery) => void
  mode: TravelMode
  setMode: (m: TravelMode) => void
  onSubmit: () => void
}

const cabins: CabinClass[] = ['Economy', 'PremiumEconomy', 'Business', 'First']
const cabinLabel: Record<CabinClass, string> = {
  Economy: 'Economy', PremiumEconomy: 'Premium economy', Business: 'Business', First: 'First',
}

export function TripStep({ query, setQuery, mode, setMode, onSubmit }: Props) {
  const v = query.vehicle ?? { year: 2019, make: 'Honda', model: 'Civic' }
  const set = (patch: Partial<TripQuery>) => setQuery({ ...query, ...patch })

  const [years, setYears] = useState<string[]>([])
  const [makes, setMakes] = useState<string[]>([])
  const [models, setModels] = useState<string[]>([])

  // Load the EPA car catalog lazily when the user switches to Car mode.
  useEffect(() => {
    if (mode !== 'Car') return
    getYears().then((ys) => {
      setYears(ys)
      if (ys.length && !ys.includes(String(v.year))) set({ vehicle: { year: Number(ys[0]), make: '', model: '' } })
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode])

  useEffect(() => {
    if (mode !== 'Car' || !v.year) return
    getMakes(String(v.year)).then((ms) => {
      setMakes(ms)
      if (ms.length && !ms.includes(v.make)) set({ vehicle: { year: v.year, make: ms[0], model: '' } })
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, v.year])

  useEffect(() => {
    if (mode !== 'Car' || !v.year || !v.make) return
    getModels(String(v.year), v.make).then((ms) => {
      setModels(ms)
      if (ms.length && !ms.includes(v.model)) set({ vehicle: { year: v.year, make: v.make, model: ms[0] } })
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, v.year, v.make])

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
                <AirportInput label="From" value={query.origin} onChange={(code) => set({ origin: code })} />
                <div className="swapbtn" onClick={swap} title="Swap"><Swap style={{ width: 15, height: 15 }} /></div>
                <AirportInput label="To" value={query.destination} onChange={(code) => set({ destination: code })} />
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
                {mode === 'Flight' && (
                  <div className="field">
                    <label>Cabin</label>
                    <div className="selwrap">
                      <select value={query.cabin} onChange={(e) => set({ cabin: e.target.value as CabinClass })}>
                        {cabins.map((c) => <option key={c} value={c}>{cabinLabel[c]}</option>)}
                      </select>
                      <ChevronDown style={{ width: 14, height: 14 }} />
                    </div>
                  </div>
                )}
              </div>

              {mode === 'Car' && (
                <div className="fieldrow carpick3" style={{ marginTop: 10 }}>
                  <VehicleSelect label="Year" value={String(v.year)} options={years} onChange={(val) => set({ vehicle: { year: Number(val), make: v.make, model: v.model } })} />
                  <VehicleSelect label="Make" value={v.make} options={makes} onChange={(val) => set({ vehicle: { year: v.year, make: val, model: v.model } })} />
                  <VehicleSelect label="Model" value={v.model} options={models} onChange={(val) => set({ vehicle: { year: v.year, make: v.make, model: val } })} />
                </div>
              )}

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

function VehicleSelect({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (v: string) => void }) {
  return (
    <div className="field">
      <label>{label}</label>
      <div className="selwrap">
        <select value={value} onChange={(e) => onChange(e.target.value)}>
          {value && !options.includes(value) && <option value={value}>{value}</option>}
          {options.length === 0 && <option value="">…</option>}
          {options.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
        <ChevronDown style={{ width: 14, height: 14 }} />
      </div>
    </div>
  )
}
