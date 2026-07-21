import { useEffect, useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent } from 'react'
import { searchAirports, type AirportRow } from '../engine/airports'

interface Props {
  label: string
  value: string
  onChange: (code: string) => void
}

/** Type-ahead airport picker: search by code, city, or name; selecting sets the IATA code. */
export function AirportInput({ label, value, onChange }: Props) {
  const [text, setText] = useState(value)
  const [results, setResults] = useState<AirportRow[]>([])
  const [open, setOpen] = useState(false)
  const [hi, setHi] = useState(0)

  useEffect(() => setText(value), [value])

  const update = (t: string) => {
    setText(t)
    const r = searchAirports(t)
    setResults(r)
    setOpen(r.length > 0)
    setHi(0)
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
    else if (e.key === 'Enter') { e.preventDefault(); if (results[hi]) pick(results[hi]) }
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
      {open && (
        <div className="ac-menu">
          {results.map((a, i) => (
            <div
              key={a.code}
              className={'ac-item' + (i === hi ? ' hi' : '')}
              onMouseDown={() => pick(a)}
              onMouseEnter={() => setHi(i)}
            >
              <span className="ac-code">{a.code}</span>
              <span className="ac-city">{a.city ? `${a.city}, ` : ''}{a.country}</span>
              <span className="ac-name">{a.name}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
