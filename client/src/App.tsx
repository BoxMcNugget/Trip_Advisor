import { useEffect, useState } from 'react'
import type { TripQuery, TravelMode, TravelOption, TripSearchResponse, VehicleSpec } from './types'
import type { Step, Theme, Weights4 } from './ui'
import { searchTrips, getVehicles } from './api'
import { shortDate } from './format'
import { TopBar } from './components/TopBar'
import { Stepper } from './components/Stepper'
import { TripStep } from './components/TripStep'
import { CompareStep } from './components/CompareStep'
import { ReviewStep } from './components/ReviewStep'

const initialQuery: TripQuery = {
  origin: 'ORD',
  destination: 'DEN',
  departDate: '2026-08-14',
  returnDate: '2026-08-18',
  travelers: 1,
  mode: 'Flight',
  cabin: 'Economy',
  vehicle: { year: 2019, make: 'Honda', model: 'Civic' },
}

const defaultWeights: Weights4 = { price: 40, time: 20, rating: 20, comfort: 20 }

export default function App() {
  const [theme, setTheme] = useState<Theme>('dark')
  const [step, setStep] = useState<Step>('trip')
  const [mode, setModeState] = useState<TravelMode>('Flight')
  const [query, setQuery] = useState<TripQuery>(initialQuery)
  const [weights, setWeights] = useState<Weights4>(defaultWeights)
  const [vehicles, setVehicles] = useState<VehicleSpec[]>([])
  const [result, setResult] = useState<TripSearchResponse | null>(null)
  const [selected, setSelected] = useState<TravelOption | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // theme -> <html data-theme>
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  // load the car picker's vehicle list once
  useEffect(() => {
    getVehicles().then(setVehicles).catch(() => setVehicles([]))
  }, [])

  // (Re)search whenever we're on the compare step and the inputs change (debounced).
  useEffect(() => {
    if (step !== 'compare') return
    const handle = setTimeout(() => {
      setLoading(true)
      setError(null)
      const q: TripQuery = {
        ...query,
        mode,
        vehicle: mode === 'Car' ? query.vehicle : undefined,
        weights: {
          price: weights.price,
          time: weights.time,
          rating: weights.rating,
          savings: 10,
          comfort: weights.comfort,
        },
      }
      searchTrips(q)
        .then((r) => setResult(r))
        .catch((e) => setError(e?.message ?? 'Something went wrong'))
        .finally(() => setLoading(false))
    }, 200)
    return () => clearTimeout(handle)
  }, [step, mode, weights, query])

  const go = (s: Step) => {
    if (s === 'review' && !selected) return
    setStep(s)
  }

  const setMode = (m: TravelMode) => {
    setModeState(m)
    setSelected(null)
  }

  const reset = () => {
    setStep('trip')
    setSelected(null)
    setResult(null)
  }

  const onSelect = (o: TravelOption) => {
    setSelected(o)
    setStep('review')
  }

  const summary = `${shortDate(query.departDate)}${query.returnDate ? ` – ${shortDate(query.returnDate)}` : ''} · ${query.travelers} ${query.travelers === 1 ? 'traveler' : 'travelers'}`

  return (
    <div className="app" id="app" data-mode={mode}>
      <TopBar onReset={reset} theme={theme} onToggleTheme={() => setTheme(theme === 'dark' ? 'light' : 'dark')} />
      <Stepper step={step} onGo={go} originCode={query.origin} destCode={query.destination} summary={summary} />

      {error && step === 'compare' && (
        <div className="wrap"><div className="error-banner">Couldn't load options: {error}. Is the API running on :5076?</div></div>
      )}

      {step === 'trip' && (
        <TripStep query={query} setQuery={setQuery} mode={mode} setMode={setMode} vehicles={vehicles} onSubmit={() => setStep('compare')} />
      )}
      {step === 'compare' && (
        <CompareStep result={result} loading={loading} mode={mode} setMode={setMode} weights={weights} setWeights={setWeights} onSelect={onSelect} />
      )}
      {step === 'review' && selected && result && (
        <ReviewStep option={selected} response={result} onBack={() => setStep('compare')} />
      )}

      <div className="footer">
        <div className="wrap">Milepost · sample data · © 2026 · <span>Reputable sources, transparent ranking, no hidden markups.</span></div>
      </div>
    </div>
  )
}
