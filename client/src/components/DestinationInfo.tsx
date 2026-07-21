import { useEffect, useState } from 'react'
import type { GeoPoint } from '../types'
import { Sun, Hotel, MapPin, Shield } from '../icons'

interface Weather { hi: number; lo: number; code: number }

// WMO weather codes → short label.
function wxText(code: number): string {
  if (code === 0) return 'Clear'
  if (code <= 2) return 'Partly cloudy'
  if (code === 3) return 'Overcast'
  if (code <= 48) return 'Fog'
  if (code <= 67) return 'Rain'
  if (code <= 77) return 'Snow'
  if (code <= 82) return 'Showers'
  if (code <= 86) return 'Snow showers'
  return 'Storms'
}

/**
 * Real "know before you go" panel: live weather from Open-Meteo (free, no key, CORS-enabled)
 * plus real search links for lodging, things to do, and official safety advisories. No
 * fabricated prices — links go to the real sources.
 */
export function DestinationInfo({ label, coord }: { label: string; coord: GeoPoint }) {
  const [w, setW] = useState<Weather | null>(null)
  const city = label.replace(/\s*\([^)]*\)\s*$/, '').trim() || label

  useEffect(() => {
    if (!coord.lat && !coord.lon) return
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${coord.lat}&longitude=${coord.lon}` +
      `&daily=temperature_2m_max,temperature_2m_min,weather_code&temperature_unit=fahrenheit&timezone=auto&forecast_days=1`
    fetch(url)
      .then((r) => r.json())
      .then((d) => {
        const day = d.daily
        if (day?.temperature_2m_max?.length) {
          setW({ hi: Math.round(day.temperature_2m_max[0]), lo: Math.round(day.temperature_2m_min[0]), code: day.weather_code[0] })
        }
      })
      .catch(() => {})
  }, [coord.lat, coord.lon])

  const hotels = `https://www.google.com/travel/search?q=${encodeURIComponent('hotels in ' + city)}`
  const things = `https://www.google.com/search?q=${encodeURIComponent('things to do in ' + city)}`
  const advisory = 'https://travel.state.gov/en/international-travel/travel-advisories.html'

  return (
    <div className="wrap kbyg">
      <div className="eyebrow">Know before you go · {city}</div>
      <h2 className="sec-head" style={{ fontSize: '1.5rem', fontWeight: 800, margin: '8px 0 18px' }}>On the ground in {city}</h2>
      <div className="dest-real">
        <div className="dest-card">
          <div className="dc-ico"><Sun style={{ width: 20, height: 20 }} /></div>
          <div>
            <div className="dc-t">Weather</div>
            <div className="dc-v num">{w ? `${w.hi}° / ${w.lo}°F · ${wxText(w.code)}` : '—'}</div>
            <div className="dc-s">Current forecast · Open-Meteo</div>
          </div>
        </div>
        <a className="dest-card link" href={hotels} target="_blank" rel="noopener noreferrer">
          <div className="dc-ico"><Hotel style={{ width: 20, height: 20 }} /></div>
          <div><div className="dc-t">Hotels</div><div className="dc-v">Search stays →</div><div className="dc-s">Google Hotels</div></div>
        </a>
        <a className="dest-card link" href={things} target="_blank" rel="noopener noreferrer">
          <div className="dc-ico"><MapPin style={{ width: 20, height: 20 }} /></div>
          <div><div className="dc-t">Things to do</div><div className="dc-v">Explore →</div><div className="dc-s">Google</div></div>
        </a>
        <a className="dest-card link" href={advisory} target="_blank" rel="noopener noreferrer">
          <div className="dc-ico"><Shield style={{ width: 20, height: 20 }} /></div>
          <div><div className="dc-t">Safety</div><div className="dc-v">Travel advisories →</div><div className="dc-s">U.S. State Dept</div></div>
        </a>
      </div>
      <p className="disclosure" style={{ marginTop: 12 }}>Live weather from Open-Meteo. Lodging &amp; activity links open real searches — Milepost doesn't mark up any prices.</p>
    </div>
  )
}
