import { useRef } from 'react'
import type { PointerEvent as ReactPointerEvent, ReactNode } from 'react'
import type { TripSearchResponse, TravelMode, TravelOption } from '../types'
import type { Weights4 } from '../ui'
import { money, hours } from '../format'
import { OptionCard } from './OptionCard'
import { Plane, Car, Check, ArrowRight, MapPin, Clock, Fuel, Bolt } from '../icons'

interface Props {
  result: TripSearchResponse | null
  loading: boolean
  mode: TravelMode
  setMode: (m: TravelMode) => void
  weights: Weights4
  setWeights: (w: Weights4) => void
  onSelect: (o: TravelOption) => void
}

export function CompareStep({ result, loading, mode, setMode, weights, setWeights, onSelect }: Props) {
  const route = result?.route
  const flights = result?.options ?? []
  const car = result?.options[0]?.car
  const carOption = result?.options[0]

  return (
    <section className="screen active">
      <div className="ctxbar">
        <div className="wrap ctxbar-inner">
          <div>
            {mode === 'Flight' ? (
              <>
                <h2>{flights.length} ways from {route?.originLabel ?? '—'} to {route?.destinationLabel ?? '—'}</h2>
                <div className="sub">Ranked by best value</div>
              </>
            ) : (
              <>
                <h2>Driving {route?.originLabel ?? '—'} → {route?.destinationLabel ?? '—'}</h2>
                <div className="sub">Fuel estimate from your car's EPA mileage &amp; gas prices on route</div>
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
            <div className="fh">Filters <a href="#" onClick={(e) => e.preventDefault()}>Reset</a></div>
            <div className="fgroup">
              <h4>What matters to you</h4>
              <WeightSlider label="Price" value={weights.price} onChange={(v) => setWeights({ ...weights, price: v })} />
              <WeightSlider label="Travel time" value={weights.time} onChange={(v) => setWeights({ ...weights, time: v })} />
              <WeightSlider label="Rating" value={weights.rating} onChange={(v) => setWeights({ ...weights, rating: v })} />
              <WeightSlider label="Comfort" value={weights.comfort} onChange={(v) => setWeights({ ...weights, comfort: v })} />
            </div>
            <div className="fgroup">
              <h4>Stops</h4>
              <StaticCheck label="Nonstop" on />
              <StaticCheck label="1 stop" on />
              <StaticCheck label="2+ stops" on />
            </div>
            <div className="fgroup">
              <h4>Cabin</h4>
              <StaticCheck label="Economy" on />
              <StaticCheck label="Premium economy" />
              <StaticCheck label="First / Business" />
            </div>
          </aside>

          <div className="results-list">
            <div className="list-meta">
              <div className="count">{flights.length} ways to get there <span>· ranked by best value</span></div>
              <select className="sortsel"><option>Best value</option><option>Cheapest first</option><option>Fastest first</option></select>
            </div>
            {loading ? (
              <div className="loading-wrap"><div className="spinner" />Comparing your options…</div>
            ) : (
              flights.map((o) => <OptionCard key={o.id} option={o} onSelect={() => onSelect(o)} />)
            )}
          </div>
        </div>
      ) : (
        <>
          <div className="wrap car-grid">
            <div className="panel">
              <div className="panel-b">
                <h4 style={{ fontSize: '.82rem', textTransform: 'uppercase', letterSpacing: '.08em', color: 'var(--ink-3)', marginBottom: 12 }}>Your vehicle</h4>
                {car && (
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
                )}
                <p className="disclosure" style={{ marginTop: 16 }}>
                  <b>Source:</b> mileage from the U.S. EPA (fueleconomy.gov); gas prices from the U.S. Energy Information Administration regional average. Change your car on step 1.
                </p>
              </div>
            </div>

            {car && (
              <div className="receipt">
                <div className="receipt-h">
                  <div><div className="rt">Estimated fuel cost</div><div style={{ fontSize: '.78rem', opacity: 0.8, marginTop: 2 }}>{route?.originLabel} → {route?.destinationLabel} · one way</div></div>
                  <div className="est"><b className="num">{money(car.fuelCostOneWay)}</b><span>≈ {money(car.fuelCostRoundTrip)} round trip</span></div>
                </div>
                <ReceiptRow icon={<MapPin style={{ width: 17, height: 17 }} />} label="Driving distance" value={`${car.distanceMiles.toLocaleString()} mi`} />
                <ReceiptRow icon={<Clock style={{ width: 17, height: 17 }} />} label="Drive time" value={hours(car.driveMinutes)} />
                <ReceiptRow icon={<Fuel style={{ width: 17, height: 17 }} />} label={car.isElectric ? 'Energy used' : 'Fuel used'} value={`${car.gallonsUsed} ${car.energyUnit}`} />
                <ReceiptRow icon={<Fuel style={{ width: 17, height: 17 }} />} label={`Avg price on route`} value={`${money(car.gasPricePerGallon, true)} / ${car.energyUnit}`} />
                <ReceiptRow icon={<Car style={{ width: 17, height: 17 }} />} label={car.isElectric ? 'Charge stops' : 'Estimated fill-ups'} value={`≈ ${car.fillUps} stops`} />
                {car.suggestedStops.length > 0 && (
                  <div className="fuelnote"><Bolt style={{ width: 18, height: 18 }} />This drive is long — we suggest {car.suggestedStops.length} overnight stop, shown on the next step.</div>
                )}
              </div>
            )}
          </div>
          <div className="wrap continue-bar">
            <button className="btn btn-accent" onClick={() => carOption && onSelect(carOption)}>
              Continue with this drive <ArrowRight style={{ width: 17, height: 17 }} />
            </button>
          </div>
        </>
      )}
    </section>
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

function StaticCheck({ label, on }: { label: string; on?: boolean }) {
  return (
    <div className="checkrow">
      <div className="left">
        <span className={'box' + (on ? ' on' : '')}>{on && <Check style={{ width: 12, height: 12 }} />}</span>
        {label}
      </div>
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
