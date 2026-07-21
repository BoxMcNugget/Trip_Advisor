import { Fragment } from 'react'
import type { ReactNode } from 'react'
import type { TravelOption, RouteInfo, DestinationOverview, TripSearchResponse, Amenities as AmenitiesT } from '../types'
import { money, duration, clock } from '../format'
import { downloadReport, printReport } from '../report'
import { RouteMap } from './RouteMap'
import { Star, ArrowLeft, ArrowRight, Plane, Car, Clock, Wifi, Tv, Meal, Power, Bolt, Shield, Hotel, Bookmark, Mail, Phone, Download } from '../icons'

interface Props {
  option: TravelOption
  response: TripSearchResponse
  onBack: () => void
}

const isNone = (s: string) => !s || s.toLowerCase() === 'none'

export function ReviewStep({ option, response, onBack }: Props) {
  const route = response.route
  const destination = response.destination
  const isCar = option.mode === 'Car'
  const bookingHost = safeHost(option.bookingUrl)

  return (
    <section className="screen active">
      <div className="wrap">
        <div className="backlink" onClick={onBack}><ArrowLeft style={{ width: 16, height: 16 }} />Back to options</div>
      </div>

      <div className="wrap review-grid">
        <div className="colstack">
          <div className="panel">
            <div className="panel-h">
              <h3>Your route</h3>
              <span className="badge badge-soft">{isCar ? `Driving route · ${route.distanceMiles.toLocaleString()} mi` : `Great-circle · ${route.distanceMiles.toLocaleString()} mi`}</span>
            </div>
            <div className="panel-b">
              <RouteMap route={route} option={option} />
              <div className="map-legend">
                <div className="mleg"><span className="md" style={{ background: 'var(--brand)' }} />Origin — {route.originLabel}</div>
                <div className="mleg"><span className="md" style={{ background: 'var(--accent)' }} />Destination — {route.destinationLabel}</div>
                <div className="mleg"><span className="md" style={{ background: 'var(--accent)', borderRadius: 2 }} />{isCar ? `Driving route · ${route.routeName}` : 'Direct flight path'}</div>
              </div>
            </div>
          </div>

          {isCar ? <DriveSummary option={option} route={route} /> : <FlightItineraryPanel option={option} />}
        </div>

        <BookPanel option={option} res={response} bookingHost={bookingHost} />
      </div>

      {destination && <KnowBeforeYouGo d={destination} />}
    </section>
  )
}

function FlightItineraryPanel({ option }: { option: TravelOption }) {
  const f = option.flight!
  const segs = f.segments
  const last = segs.length - 1
  return (
    <div className="panel">
      <div className="panel-h">
        <h3>Your itinerary · Outbound</h3>
        {option.badges.includes('Best value') && (
          <span className="badge badge-best"><Star style={{ width: 12, height: 12 }} />Best value · {option.score}</span>
        )}
      </div>
      <div className="panel-b">
        <div className="airline" style={{ marginBottom: 20 }}>
          <span className="al-logo" style={{ background: option.providerColor }}>{option.providerCode}</span>
          <div>
            <div className="al-name">{option.provider} · {segs[0].flightNumber}</div>
            <div className="al-sub">{segs[0].aircraft} · Economy</div>
          </div>
        </div>

        <div className="timeline">
          <div className="tl-node">
            <div className="tl-time num">{fmt(segs[0].departure)} · {segs[0].from.city} ({segs[0].from.code})</div>
            <div className="tl-place">{segs[0].from.name}</div>
          </div>
          {segs.map((s, i) => (
            <Fragment key={i}>
              <div className="tl-leg"><Plane style={{ width: 15, height: 15 }} />{duration(s.durationMinutes)} · {s.from.code} → {s.to.code}</div>
              <div className={'tl-node' + (i === last ? ' plane' : '')}>
                <div className="tl-time num">{fmt(s.arrival)} · {s.to.city} ({s.to.code})</div>
                <div className="tl-place">{i === last ? 'Arrives on time' : `Connection · ${f.layovers[i]?.minutes ?? ''}m layover`}</div>
              </div>
            </Fragment>
          ))}
        </div>

        {f.stops === 0 ? (
          <div className="lay-chip"><Clock style={{ width: 15, height: 15 }} />Nonstop — no layovers on this route</div>
        ) : (
          <div className="lay-chip"><Clock style={{ width: 15, height: 15 }} />{f.stops} stop{f.stops > 1 ? 's' : ''} · {f.layovers.map((l) => `${l.minutes}m at ${l.airport.code}`).join(', ')}</div>
        )}

        {option.amenities && <AmenityGrid a={option.amenities} />}
      </div>
    </div>
  )
}

function AmenityGrid({ a }: { a: AmenitiesT }) {
  return (
    <>
      <h4 style={{ fontSize: '.95rem', margin: '6px 0 14px' }}>What's included on board</h4>
      <div className="amenities">
        <Amenity no={isNone(a.wifi)} icon={<Wifi width={22} height={22} />} title="Wi-Fi" sub={a.wifi} />
        <Amenity no={isNone(a.entertainment)} icon={<Tv width={22} height={22} />} title="Entertainment" sub={a.entertainment} />
        <Amenity no={isNone(a.meal)} icon={<Meal width={22} height={22} />} title="Meal" sub={isNone(a.meal) ? 'None' : a.meal} />
        <Amenity no={isNone(a.power)} icon={<Power width={22} height={22} />} title="Power" sub={a.power} />
      </div>
    </>
  )
}

function Amenity({ no, icon, title, sub }: { no: boolean; icon: ReactNode; title: string; sub: string }) {
  return (
    <div className={'amenity' + (no ? ' no' : '')}>
      {icon}
      <div className="at">{title}</div>
      <div className="as">{sub}</div>
    </div>
  )
}

function DriveSummary({ option, route }: { option: TravelOption; route: RouteInfo }) {
  const car = option.car!
  const stops = car.suggestedStops
  return (
    <div className="panel">
      <div className="panel-h">
        <h3>Your drive · Outbound</h3>
        <span className="badge badge-soft">{car.vehicle.year} {car.vehicle.make} {car.vehicle.model}</span>
      </div>
      <div className="panel-b">
        <div className="timeline">
          <div className="tl-node">
            <div className="tl-time num">Depart · {route.originLabel}</div>
            <div className="tl-place">{car.routeName} · morning start recommended</div>
          </div>
          {stops.map((s, i) => (
            <Fragment key={i}>
              <div className="tl-leg"><Car style={{ width: 15, height: 15 }} />{duration(s.legMinutes)} · {s.milesFromStart} mi</div>
              <div className="tl-node">
                <div className="tl-time num">Overnight · {s.city}, {s.state}</div>
                <div className="tl-place">Rest stop — hotels from $89 below</div>
              </div>
            </Fragment>
          ))}
          <div className="tl-leg"><Car style={{ width: 15, height: 15 }} />{duration(car.driveMinutes - stops.reduce((t, s) => t + s.legMinutes, 0))} · remaining leg</div>
          <div className="tl-node plane">
            <div className="tl-time num">Arrive · {route.destinationLabel}</div>
            <div className="tl-place">Total {car.distanceMiles.toLocaleString()} mi · {duration(car.driveMinutes)} driving</div>
          </div>
        </div>
        {stops.length > 0 && (
          <div className="lay-chip"><Bolt style={{ width: 15, height: 15 }} />Long haul — we split this into {stops.length + 1} days with an overnight stop.</div>
        )}
      </div>
    </div>
  )
}

function BookPanel({ option, res, bookingHost }: { option: TravelOption; res: TripSearchResponse; bookingHost: string }) {
  const isCar = option.mode === 'Car'
  const pb = option.priceBreakdown
  return (
    <div className="panel" style={{ position: 'sticky', top: 150 }}>
      <div className="panel-b">
        <div className="eyebrow">{isCar ? 'Estimated trip cost · round trip' : 'Total · round trip'}</div>
        <div className="book-price num" style={{ margin: '6px 0 14px' }}>{money(isCar ? (pb?.total ?? option.price) : option.price)}</div>

        {pb?.lines.map((l, i) => (
          <div key={i} className="brk">
            <span>{l.label}</span>
            <span className="num" style={l.included && l.amount === 0 ? { color: 'var(--positive)' } : undefined}>
              {l.included && l.amount === 0 ? 'Included' : money(l.amount)}
            </span>
          </div>
        ))}
        <div className="brk total"><span>{isCar ? 'Est. all-in' : 'You pay'}</span><span className="num">{money(pb?.total ?? option.price)}</span></div>

        <a className="btn btn-accent" href={option.bookingUrl} target="_blank" rel="noopener noreferrer" style={{ width: '100%', marginTop: 16 }}>
          {isCar ? <Car style={{ width: 17, height: 17 }} /> : <ArrowRight style={{ width: 17, height: 17 }} />}
          {isCar ? 'Open driving directions' : `Get tickets on ${bookingHost}`}
        </a>

        {isCar ? (
          <p className="disclosure"><b>Estimate only:</b> fuel figures use your car's EPA mileage and current regional gas prices. Actual cost varies with traffic, weather, and driving style.</p>
        ) : (
          <p className="disclosure"><b>How we're paid:</b> Milepost may earn a commission when you book through this link, at no extra cost to you. It never changes your price or how we rank options.</p>
        )}

        <div className="actions">
          <button className="btn btn-ghost" onClick={() => downloadReport(res, option)}><Bookmark style={{ width: 15, height: 15 }} />Save file</button>
          <button className="btn btn-ghost" onClick={() => printReport(res, option)}><Download style={{ width: 15, height: 15 }} />Download PDF</button>
          <button className="btn btn-ghost" disabled title="Coming soon" style={{ opacity: 0.5, cursor: 'not-allowed' }}><Mail style={{ width: 15, height: 15 }} />Email</button>
          <button className="btn btn-ghost" disabled title="Coming soon" style={{ opacity: 0.5, cursor: 'not-allowed' }}><Phone style={{ width: 15, height: 15 }} />Text</button>
        </div>
      </div>
    </div>
  )
}

function KnowBeforeYouGo({ d }: { d: DestinationOverview }) {
  return (
    <div className="wrap kbyg">
      <div className="eyebrow">Know before you go · {d.city}, {d.region}</div>
      <h2 className="sec-head" style={{ fontSize: '1.5rem', fontWeight: 800, margin: '8px 0 18px' }}>On the ground in {d.city}</h2>

      <div className="advisory">
        <div className="av-ico"><Shield style={{ width: 22, height: 22 }} /></div>
        <div>
          <h4>{d.advisory.title}</h4>
          <p>{d.advisory.summary} {d.weatherNote}</p>
          <div className="src">Source: {d.advisory.source} · {d.advisory.updatedText}</div>
        </div>
      </div>

      <div className="dest-cols">
        <div>
          <div className="eyebrow" style={{ marginBottom: 12 }}>Where to stay</div>
          {d.lodging.slice(0, 2).map((h) => (
            <div className="hotel" key={h.name}>
              <div className="himg"><Hotel style={{ width: 26, height: 26 }} /></div>
              <div>
                <h4>{h.name}</h4>
                <div className="hsub">{h.area} · {h.rating} ★ ({h.reviews.toLocaleString()}) · {h.note}</div>
              </div>
              <div className="hprice"><b className="num">{money(h.pricePerNight)}</b><span>/ night</span></div>
            </div>
          ))}
          <p className="disclosure" style={{ marginTop: 6 }}><b>Source:</b> sample lodging data — Booking.com / Expedia partner feeds wire in later.</p>
        </div>
        <div>
          <div className="eyebrow" style={{ marginBottom: 12 }}>Daily budget</div>
          <div className="panel foodcard">
            {d.food.items.map((it) => (
              <div className="foodrow" key={it.label}><span>{it.label}</span><span className="fv num">{money(it.amount, it.amount % 1 !== 0)}</span></div>
            ))}
            <div className="foodrow"><span style={{ fontWeight: 800 }}>Typical day, one person</span><span className="fv num">{money(d.food.perDay)} <small>/ day</small></span></div>
          </div>
        </div>
      </div>
    </div>
  )
}

const fmt = (iso: string) => {
  const { time, ampm } = clock(iso)
  return `${time} ${ampm}`
}

function safeHost(url: string): string {
  try {
    return new URL(url).host.replace(/^www\./, '')
  } catch {
    return 'the provider'
  }
}
