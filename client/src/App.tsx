import { useEffect, useState } from 'react'
import type { TripQuery, TravelMode, TravelOption, TripSearchResponse } from './types'
import type { Step, Theme, Weights4 } from './ui'
import { searchTrips } from './api'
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
  const [result, setResult] = useState<TripSearchResponse | null>(null)
  const [selected, setSelected] = useState<TravelOption | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  // theme -> <html data-theme>
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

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
        .catch((e) => {
          setResult(null)
          setError(e?.message ?? "We couldn't retrieve live data right now. Please try again later.")
        })
        .finally(() => setLoading(false))
    }, 200)
    return () => clearTimeout(handle)
  }, [step, mode, weights, query, reloadKey])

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

      {step === 'trip' && (
        <TripStep query={query} setQuery={setQuery} mode={mode} setMode={setMode} onSubmit={() => setStep('compare')} />
      )}
      {step === 'compare' && (
        <CompareStep
          result={result}
          loading={loading}
          error={error}
          onRetry={() => setReloadKey((k) => k + 1)}
          mode={mode}
          setMode={setMode}
          query={query}
          setQuery={setQuery}
          weights={weights}
          setWeights={setWeights}
          onSelect={onSelect}
        />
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
