import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent } from 'react'
import { searchAirports, nearestAirports, type AirportRow } from '../engine/airports'

interface Props {
  label: string
  value: string
  onChange: (code: string) => void
}

interface Item {
  a: AirportRow
  near?: number // miles from the typed place
  place?: string
}

/**
 * Type-ahead airport picker. Matches airports directly by code/city/name, and — via Open-Meteo's
 * free geocoder — also suggests the nearest airports to a typed city that has no airport of its own
 * (e.g. "Boulder" → DEN). Selecting sets the IATA code.
 */
export function AirportInput({ label, value, onChange }: Props) {
  const [text, setText] = useState(value)
  const [results, setResults] = useState<Item[]>([])
  const [open, setOpen] = useState(false)
  const [hi, setHi] = useState(0)
  const geoTimer = useRef<number | undefined>(undefined)
  const reqId = useRef(0)

  useEffect(() => setText(value), [value])

  const update = (t: string) => {
    setText(t)
    const local: Item[] = searchAirports(t).map((a) => ({ a }))
    setResults(local)
    setOpen(true)
    setHi(0)

    window.clearTimeout(geoTimer.current)
    const id = ++reqId.current
    if (t.trim().length >= 3) {
      geoTimer.current = window.setTimeout(() => geocodeNearby(t, local, id), 350)
    }
  }

  const geocodeNearby = async (t: string, local: Item[], id: number) => {
    try {
      const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(t)}&count=1&language=en&format=json`)
      const d = await r.json()
      const g = d.results?.[0]
      if (!g || id !== reqId.current) return
      const codes = new Set(local.map((i) => i.a.code))
      const extra: Item[] = nearestAirports(g.latitude, g.longitude, 4)
        .filter((n) => !codes.has(n.a.code))
        .map((n) => ({ a: n.a, near: n.distanceMi, place: g.name }))
      setResults((prev) => [...prev.filter((i) => i.near === undefined), ...extra].slice(0, 8))
    } catch {
      /* ignore geocode failures */
    }
  }

  const pick = (a: AirportRow) => {
    onChange(a.code)
    setText(a.code)
    setOpen(false)
  }

  const onKey = (e: ReactKeyboardEvent) => {
    if (!open) return
    if (e.key === 'ArrowDown') { e.preventDefault(); setHi((h) => Math.min(h + 1, results.length - 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setHi((h) => Math.max(h - 1, 0)) }
    else if (e.key === 'Enter') { e.preventDefault(); if (results[hi]) pick(results[hi].a) }
    else if (e.key === 'Escape') setOpen(false)
  }

  return (
    <div className="field acfield">
      <label>{label}</label>
      <input
        value={text}
        onChange={(e) => update(e.target.value)}
        onFocus={() => { if (text) update(text) }}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={onKey}
        placeholder="City or airport code"
        autoComplete="off"
        aria-label={label}
      />
      {open && results.length > 0 && (
        <div className="ac-menu">
          {results.map((it, i) => (
            <div
              key={it.a.code + (it.near ?? '')}
              className={'ac-item' + (i === hi ? ' hi' : '')}
              onMouseDown={() => pick(it.a)}
              onMouseEnter={() => setHi(i)}
            >
              <span className="ac-code">{it.a.code}</span>
              <span className="ac-city">{it.a.city ? `${it.a.city}, ` : ''}{it.a.country}</span>
              <span className="ac-name">
                {it.near !== undefined ? `≈ ${it.near} mi from ${it.place} · ${it.a.name}` : it.a.name}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
