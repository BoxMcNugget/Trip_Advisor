import { useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent, ReactNode } from 'react'
import type { TripSearchResponse, TravelMode, TravelOption, TripQuery, CabinClass } from '../types'
import type { Weights4 } from '../ui'
import { money, hours } from '../format'
import { OptionCard } from './OptionCard'
import { PriceInsightsBar } from './PriceInsights'
import { Plane, Car, Check, ArrowRight, MapPin, Clock, Fuel, Bolt } from '../icons'

interface Props {
  result: TripSearchResponse | null
  loading: boolean
  error: string | null
  onRetry: () => void
  mode: TravelMode
  setMode: (m: TravelMode) => void
  query: TripQuery
  setQuery: (q: TripQuery) => void
  weights: Weights4
  setWeights: (w: Weights4) => void
  onSelect: (o: TravelOption) => void
}

const cabins: { v: CabinClass; label: string }[] = [
  { v: 'Economy', label: 'Economy' },
  { v: 'PremiumEconomy', label: 'Premium economy' },
  { v: 'Business', label: 'Business' },
  { v: 'First', label: 'First' },
]

const DEFAULT_STOPS = { nonstop: true, one: true, more: true }
const DEFAULT_WEIGHTS: Weights4 = { price: 40, time: 20, rating: 20, comfort: 20 }

export function CompareStep({ result, loading, error, onRetry, mode, setMode, query, setQuery, weights, setWeights, onSelect }: Props) {
  const [stops, setStops] = useState(DEFAULT_STOPS)

  const route = result?.route
  const allFlights = result?.options ?? []
  const flights = allFlights.filter((o) => (o.stops === 0 ? stops.nonstop : o.stops === 1 ? stops.one : stops.more))
  const count = (n: (s: number) => boolean) => allFlights.filter((o) => n(o.stops)).length

  const car = result?.options[0]?.car
  const carOption = result?.options[0]

  const resetFilters = () => {
    setStops(DEFAULT_STOPS)
    setWeights(DEFAULT_WEIGHTS)
  }

  return (
    <section className="screen active">
      <div className="ctxbar">
        <div className="wrap ctxbar-inner">
          <div>
            {mode === 'Flight' ? (
              <>
                <h2>Flights · {route?.originLabel ?? query.origin} → {route?.destinationLabel ?? query.destination}</h2>
                <div className="sub">Ranked by best value</div>
              </>
            ) : (
              <>
                <h2>Driving · {route?.originLabel ?? query.origin} → {route?.destinationLabel ?? query.destination}</h2>
                <div className="sub">Fuel estimate from your car's mileage &amp; gas prices on route</div>
              </>
            )}
          </div>
          <div className="modetabs">
            <div className={'modetab' + (mode === 'Flight' ? ' on' : '')} onClick={() => setMode('Flight')}>
              <Plane style={{ width: 16, height: 16 }} />Flights
            </div>
            <div className={'modetab' + (mode === 'Car' ? ' on' : '')} onClick={() => setMode('Car')}>
              <Car style={{ width: 16, height: 16 }} />Drive
            </div>
          </div>
        </div>
      </div>

      {mode === 'Flight' ? (
        <div className="wrap results-body">
          <aside className="filters">
            <div className="fh">Filters <a href="#" onClick={(e) => { e.preventDefault(); resetFilters() }}>Reset</a></div>
            <div className="fgroup">
              <h4>What matters to you</h4>
              <WeightSlider label="Price" value={weights.price} onChange={(v) => setWeights({ ...weights, price: v })} />
              <WeightSlider label="Travel time" value={weights.time} onChange={(v) => setWeights({ ...weights, time: v })} />
              <WeightSlider label="Rating" value={weights.rating} onChange={(v) => setWeights({ ...weights, rating: v })} />
              <WeightSlider label="Comfort" value={weights.comfort} onChange={(v) => setWeights({ ...weights, comfort: v })} />
            </div>
            <div className="fgroup">
              <h4>Stops</h4>
              <Toggle label="Nonstop" on={stops.nonstop} count={count((s) => s === 0)} onClick={() => setStops({ ...stops, nonstop: !stops.nonstop })} />
              <Toggle label="1 stop" on={stops.one} count={count((s) => s === 1)} onClick={() => setStops({ ...stops, one: !stops.one })} />
              <Toggle label="2+ stops" on={stops.more} count={count((s) => s >= 2)} onClick={() => setStops({ ...stops, more: !stops.more })} />
            </div>
            <div className="fgroup">
              <h4>Cabin</h4>
              {cabins.map((c) => (
                <Toggle key={c.v} label={c.label} on={query.cabin === c.v} radio onClick={() => setQuery({ ...query, cabin: c.v })} />
              ))}
            </div>
          </aside>

          <div className="results-list">
            {result?.priceInsights && !error && <PriceInsightsBar insights={result.priceInsights} />}
            <div className="list-meta">
              <div className="count">{flights.length} of {allFlights.length} flights <span>· ranked by best value</span></div>
            </div>
            {error ? (
              <ErrorState error={error} onRetry={onRetry} />
            ) : loading ? (
              <div className="loading-wrap"><div className="spinner" />Searching flights…</div>
            ) : flights.length === 0 ? (
              <div className="loading-wrap">No flights match your filters.</div>
            ) : (
              flights.map((o) => <OptionCard key={o.id} option={o} onSelect={() => onSelect(o)} />)
            )}
          </div>
        </div>
      ) : (
        <>
          {error ? (
            <div className="wrap"><ErrorState error={error} onRetry={onRetry} /></div>
          ) : loading || !car ? (
            <div className="wrap"><div className="loading-wrap"><div className="spinner" />Estimating your drive…</div></div>
          ) : (
            <>
              <div className="wrap car-grid">
                <div className="panel">
                  <div className="panel-b">
                    <h4 style={{ fontSize: '.82rem', textTransform: 'uppercase', letterSpacing: '.08em', color: 'var(--ink-3)', marginBottom: 12 }}>Your vehicle</h4>
                    <div className="carspec">
                      <div className="cs-ico"><Car style={{ width: 24, height: 24 }} /></div>
                      <div>
                        <div style={{ fontWeight: 800 }}>{car.vehicle.year} {car.vehicle.make} {car.vehicle.model} · {car.vehicle.trim}</div>
                        <div style={{ fontSize: '.82rem', color: 'var(--ink-3)' }}>
                          EPA combined economy · {car.vehicle.tankGallons > 0 ? `${car.vehicle.tankGallons} gal tank` : 'electric'}
                        </div>
                        <div className="mpg">
                          <div><b className="num">{car.vehicle.combinedMpg}</b><span>{car.isElectric ? 'MPGe' : 'MPG'} combined</span></div>
                          <div><b className="num">{car.vehicle.cityMpg}</b><span>city</span></div>
                          <div><b className="num">{car.vehicle.highwayMpg}</b><span>highway</span></div>
                        </div>
                      </div>
                    </div>
                    <p className="disclosure" style={{ marginTop: 16 }}>
                      <b>Source:</b> route from OpenRouteService; gas price from the U.S. EIA. Change your car on step 1.
                    </p>
                  </div>
                </div>

                <div className="receipt">
                  <div className="receipt-h">
                    <div><div className="rt">Estimated fuel cost</div><div style={{ fontSize: '.78rem', opacity: 0.8, marginTop: 2 }}>{route?.originLabel} → {route?.destinationLabel} · one way</div></div>
                    <div className="est"><b className="num">{money(car.fuelCostOneWay)}</b><span>≈ {money(car.fuelCostRoundTrip)} round trip</span></div>
                  </div>
                  <ReceiptRow icon={<MapPin style={{ width: 17, height: 17 }} />} label="Driving distance" value={`${car.distanceMiles.toLocaleString()} mi`} />
                  <ReceiptRow icon={<Clock style={{ width: 17, height: 17 }} />} label="Drive time" value={hours(car.driveMinutes)} />
                  <ReceiptRow icon={<Fuel style={{ width: 17, height: 17 }} />} label={car.isElectric ? 'Energy used' : 'Fuel used'} value={`${car.gallonsUsed} ${car.energyUnit}`} />
                  <ReceiptRow icon={<Fuel style={{ width: 17, height: 17 }} />} label="Avg price on route" value={`${money(car.gasPricePerGallon, true)} / ${car.energyUnit}`} />
                  <ReceiptRow icon={<Car style={{ width: 17, height: 17 }} />} label={car.isElectric ? 'Charge stops' : 'Estimated fill-ups'} value={`≈ ${car.fillUps} stops`} />
                  {car.suggestedStops.length > 0 && (
                    <div className="fuelnote"><Bolt style={{ width: 18, height: 18 }} />This drive is long — we suggest {car.suggestedStops.length} overnight stop, shown on the next step.</div>
                  )}
                </div>
              </div>
              <div className="wrap continue-bar">
                <button className="btn btn-accent" onClick={() => carOption && onSelect(carOption)}>
                  Continue with this drive <ArrowRight style={{ width: 17, height: 17 }} />
                </button>
              </div>
            </>
          )}
        </>
      )}
    </section>
  )
}

function ErrorState({ error, onRetry }: { error: string; onRetry: () => void }) {
  return (
    <div className="loading-wrap">
      <div style={{ fontWeight: 800, color: 'var(--ink)', fontSize: '1.05rem' }}>We couldn't retrieve live data</div>
      <div style={{ maxWidth: '44ch', textAlign: 'center' }}>{error}</div>
      <button className="btn btn-accent" onClick={onRetry}>Try again</button>
    </div>
  )
}

function ReceiptRow({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="rrow">
      <span className="rk">{icon}{label}</span>
      <span className="rv num">{value}</span>
    </div>
  )
}

function Toggle({ label, on, count, radio, onClick }: { label: string; on: boolean; count?: number; radio?: boolean; onClick: () => void }) {
  return (
    <div className="checkrow" onClick={onClick} style={{ cursor: 'pointer' }}>
      <div className="left">
        <span className={'box' + (on ? ' on' : '')} style={radio ? { borderRadius: '50%' } : undefined}>{on && <Check style={{ width: 12, height: 12 }} />}</span>
        {label}
      </div>
      {count !== undefined && <span className="num" style={{ color: 'var(--ink-3)' }}>{count}</span>}
    </div>
  )
}

function WeightSlider({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const set = (clientX: number) => {
    const el = ref.current
    if (!el) return
    const r = el.getBoundingClientRect()
    let p = (clientX - r.left) / r.width
    p = Math.max(0, Math.min(1, p))
    onChange(Math.round(p * 100))
  }
  const onDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    set(e.clientX)
    const move = (ev: PointerEvent) => set(ev.clientX)
    const up = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
  }
  return (
    <div className="weight">
      <div className="wl">{label} <b className="num">{value}%</b></div>
      <div className="wtrack" ref={ref} onPointerDown={onDown} style={{ cursor: 'pointer' }}>
        <div className="wfill" style={{ width: value + '%' }} />
        <div className="wknob" style={{ left: value + '%' }} />
      </div>
    </div>
  )
}
