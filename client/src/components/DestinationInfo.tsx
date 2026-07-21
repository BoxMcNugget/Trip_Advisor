import { useEffect, useState } from 'react'
import type { GeoPoint } from '../types'
import { countryOf } from '../engine/airports'
import { money } from '../format'
import { Sun, Shield, Hotel, Star, MapPin } from '../icons'

const DEV = import.meta.env.DEV

interface Weather { hi: number; lo: number; code: number }
interface Advisory { level: number | null; title: string; source: string; link: string; none: boolean }
interface HotelResult { name: string; pricePerNight: number | null; rating: number | null; reviews: number | null; type: string; thumbnail: string | null }
interface ThingResult { title: string; description: string; rating: number | null; reviews: number | null; thumbnail: string | null }

interface Props {
  label: string
  coord: GeoPoint
  code: string
  checkIn?: string | null
  checkOut?: string | null
}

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

async function jget<T>(url: string): Promise<T> {
  const r = await fetch(url)
  if (!r.ok) throw new Error(String(r.status))
  return r.json()
}

const nextDay = (d: string) => {
  const dt = new Date(d + 'T00:00:00')
  dt.setDate(dt.getDate() + 1)
  return dt.toISOString().slice(0, 10)
}

export function DestinationInfo({ label, coord, code, checkIn, checkOut }: Props) {
  const city = label.replace(/\s*\([^)]*\)\s*$/, '').trim() || label
  const [w, setW] = useState<Weather | null>(null)
  const [adv, setAdv] = useState<Advisory | null>(null)
  const [hotels, setHotels] = useState<HotelResult[] | null>(null)
  const [things, setThings] = useState<ThingResult[] | null>(null)

  useEffect(() => {
    // Weather — Open-Meteo (free, no key, CORS-enabled) directly from the browser.
    if (coord.lat || coord.lon) {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${coord.lat}&longitude=${coord.lon}` +
        `&daily=temperature_2m_max,temperature_2m_min,weather_code&temperature_unit=fahrenheit&timezone=auto&forecast_days=1`
      fetch(url).then((r) => r.json()).then((d) => {
        const day = d.daily
        if (day?.temperature_2m_max?.length) setW({ hi: Math.round(day.temperature_2m_max[0]), lo: Math.round(day.temperature_2m_min[0]), code: day.weather_code[0] })
      }).catch(() => {})
    }

    const country = countryOf(code)
    jget<Advisory>(`/api/advisory?country=${encodeURIComponent(country)}`).then(setAdv).catch(() => setAdv(DEV ? DEV_ADVISORY : { level: null, title: 'Advisory unavailable', source: 'U.S. State Department', link: STATE_LINK, none: false }))

    const ci = checkIn || ''
    const co = checkOut || (checkIn ? nextDay(checkIn) : '')
    jget<HotelResult[]>(`/api/hotels?city=${encodeURIComponent(city)}&checkIn=${ci}&checkOut=${co}`).then(setHotels).catch(() => setHotels(DEV ? DEV_HOTELS : []))
    jget<ThingResult[]>(`/api/things?city=${encodeURIComponent(city)}`).then(setThings).catch(() => setThings(DEV ? DEV_THINGS : []))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [coord.lat, coord.lon, code, checkIn, checkOut])

  const advClass = adv?.none ? 'none' : (adv?.level ?? 0) >= 3 ? 'crit' : (adv?.level ?? 0) === 2 ? 'warn' : 'none'
  const gmaps = (q: string) => `https://www.google.com/search?q=${encodeURIComponent(q)}`

  return (
    <div className="wrap kbyg">
      <div className="eyebrow">Know before you go · {city}</div>
      <h2 className="sec-head" style={{ fontSize: '1.5rem', fontWeight: 800, margin: '8px 0 18px' }}>On the ground in {city}</h2>

      <div className="dest-stats2">
        <div className="dest-card">
          <div className="dc-ico"><Sun style={{ width: 20, height: 20 }} /></div>
          <div>
            <div className="dc-t">Weather</div>
            <div className="dc-v num">{w ? `${w.hi}° / ${w.lo}°F · ${wxText(w.code)}` : '—'}</div>
            <div className="dc-s">Current forecast · Open-Meteo</div>
          </div>
        </div>
        <a className={'dest-card advisory-stat ' + advClass} href={adv?.link} target="_blank" rel="noopener noreferrer">
          <div className="dc-ico" style={advClass === 'crit' ? { background: 'var(--critical)', color: '#fff' } : advClass === 'warn' ? { background: 'var(--warn)', color: '#fff' } : { background: 'var(--positive)', color: '#fff' }}>
            <Shield style={{ width: 20, height: 20 }} />
          </div>
          <div>
            <div className="dc-t">Travel advisory{adv && !adv.none && adv.level ? ` · Level ${adv.level}` : ''}</div>
            <div className="dc-v" style={{ fontSize: '.9rem' }}>{adv ? adv.title : '—'}</div>
            <div className="dc-s">{adv?.source ?? 'U.S. State Department'}</div>
          </div>
        </a>
      </div>

      <div className="dest-lists">
        <div>
          <div className="dlist-h"><div className="eyebrow">Where to stay</div><a href={gmaps('hotels in ' + city)} target="_blank" rel="noopener noreferrer">More →</a></div>
          {hotels === null ? (
            <div className="di-empty">Finding hotels…</div>
          ) : hotels.length === 0 ? (
            <div className="di-empty">No hotel data available.</div>
          ) : (
            hotels.slice(0, 3).map((h) => (
              <a className="ditem" key={h.name} href={gmaps(`${h.name} ${city}`)} target="_blank" rel="noopener noreferrer">
                <Thumb src={h.thumbnail} fallback={<Hotel style={{ width: 22, height: 22 }} />} />
                <div>
                  <div className="di-name">{h.name}</div>
                  <div className="di-sub">{h.type}{h.rating ? ` · ${h.rating}★${h.reviews ? ` (${h.reviews.toLocaleString()})` : ''}` : ''}</div>
                </div>
                <div className="di-price">{h.pricePerNight ? <><b>{money(h.pricePerNight)}</b><span>/ night</span></> : <span>See price</span>}</div>
              </a>
            ))
          )}
        </div>
        <div>
          <div className="dlist-h"><div className="eyebrow">Things to do</div><a href={gmaps('things to do in ' + city)} target="_blank" rel="noopener noreferrer">More →</a></div>
          {things === null ? (
            <div className="di-empty">Finding attractions…</div>
          ) : things.length === 0 ? (
            <div className="di-empty">No attraction data available.</div>
          ) : (
            things.slice(0, 4).map((t) => (
              <a className="ditem" key={t.title} href={gmaps(`${t.title} ${city}`)} target="_blank" rel="noopener noreferrer">
                <Thumb src={t.thumbnail} fallback={<MapPin style={{ width: 22, height: 22 }} />} />
                <div>
                  <div className="di-name">{t.title}</div>
                  <div className="di-sub">{t.rating ? <><Star style={{ width: 12, height: 12, verticalAlign: '-1px', color: 'var(--accent)' }} /> {t.rating}{t.reviews ? ` (${t.reviews.toLocaleString()})` : ''}</> : t.description}</div>
                </div>
              </a>
            ))
          )}
        </div>
      </div>
      <p className="disclosure" style={{ marginTop: 14 }}>Weather from Open-Meteo · hotels &amp; attractions from Google (SerpApi) · advisory from the U.S. State Department. Milepost doesn't mark up prices.</p>
    </div>
  )
}

function Thumb({ src, fallback }: { src: string | null; fallback: React.ReactNode }) {
  const [failed, setFailed] = useState(false)
  if (src && !failed) return <img className="di-thumb" src={src} alt="" onError={() => setFailed(true)} />
  return <div className="di-thumb di-thumb-ph">{fallback}</div>
}

const STATE_LINK = 'https://travel.state.gov/en/international-travel/travel-advisories.html'
const DEV_ADVISORY: Advisory = { level: 1, title: 'No current advisories — domestic U.S. travel', source: 'U.S. State Department', link: STATE_LINK, none: true }
const DEV_HOTELS: HotelResult[] = [
  { name: 'The Maven Hotel', pricePerNight: 189, rating: 4.6, reviews: 2140, type: 'Hotel', thumbnail: null },
  { name: 'Hampton Inn Denver Downtown', pricePerNight: 154, rating: 4.3, reviews: 1880, type: 'Hotel', thumbnail: null },
  { name: 'The Ramble Hotel', pricePerNight: 212, rating: 4.7, reviews: 960, type: 'Boutique hotel', thumbnail: null },
]
const DEV_THINGS: ThingResult[] = [
  { title: 'Denver Art Museum', description: 'Art museum', rating: 4.6, reviews: 13000, thumbnail: null },
  { title: 'Red Rocks Park & Amphitheatre', description: 'Concert venue', rating: 4.8, reviews: 61000, thumbnail: null },
  { title: 'Denver Botanic Gardens', description: 'Botanical garden', rating: 4.7, reviews: 18000, thumbnail: null },
  { title: 'Union Station', description: 'Historic landmark', rating: 4.7, reviews: 9000, thumbnail: null },
]
