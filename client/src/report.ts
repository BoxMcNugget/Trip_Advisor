import type { TripSearchResponse, TravelOption } from './types'
import { money, duration, clock, shortDate } from './format'

// Builds a clean, self-contained HTML trip report (no backend, no DB) that can be
// downloaded as a file or sent to the browser's print-to-PDF. Always light-themed
// (documents read better on white) with inline styles so the saved file is standalone.

const esc = (s: string) =>
  s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!))

const fmtTime = (iso: string) => {
  const { time, ampm } = clock(iso)
  return `${time} ${ampm}`
}

export function reportFileName(res: TripSearchResponse): string {
  return `milepost-${res.query.origin}-${res.query.destination}.html`.toLowerCase()
}

export function buildReportHtml(res: TripSearchResponse, option: TravelOption): string {
  const q = res.query
  const isCar = option.mode === 'Car'
  const generated = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
  const title = `Milepost trip — ${q.origin} to ${q.destination}`

  const breakdown = (option.priceBreakdown?.lines ?? [])
    .map((l) => `<tr><td>${esc(l.label)}</td><td class="num">${l.included && l.amount === 0 ? 'Included' : money(l.amount, l.amount % 1 !== 0)}</td></tr>`)
    .join('')
  const total = option.priceBreakdown?.total ?? option.price

  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<style>
  @page { margin: 18mm; }
  * { box-sizing: border-box; }
  html, body { background: #ffffff; }
  body { font-family: "Segoe UI", system-ui, -apple-system, sans-serif; color: #16233b; margin: 0; padding: 28px; line-height: 1.5; }
  .num { font-variant-numeric: tabular-nums; }
  header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid #16233b; padding-bottom: 14px; }
  .brand { display: flex; align-items: center; gap: 10px; font-weight: 800; font-size: 1.4rem; letter-spacing: -.02em; }
  .brand .dot { width: 26px; height: 26px; border-radius: 8px; background: #16233b; color: #fff; display: grid; place-items: center; font-size: .8rem; }
  .meta { text-align: right; font-size: .8rem; color: #6b7280; }
  h1 { font-size: 1.5rem; margin: 22px 0 2px; }
  .sub { color: #6b7280; font-weight: 600; }
  h2 { font-size: .78rem; text-transform: uppercase; letter-spacing: .1em; color: #737c90; margin: 26px 0 10px; border-bottom: 1px solid #e5e2d9; padding-bottom: 6px; }
  .badges { margin: 10px 0; }
  .badge { display: inline-block; background: #e8931f; color: #2a1a05; font-weight: 800; font-size: .72rem; text-transform: uppercase; padding: 3px 10px; border-radius: 999px; margin-right: 6px; }
  .badge.soft { background: #f3f1ec; color: #47526a; }
  .row { display: flex; justify-content: space-between; padding: 7px 0; border-bottom: 1px solid #f0eee8; }
  .row:last-child { border-bottom: 0; }
  .row .k { color: #47526a; }
  .row .v { font-weight: 700; }
  table { width: 100%; border-collapse: collapse; }
  td { padding: 7px 0; border-bottom: 1px solid #f0eee8; }
  td.num { text-align: right; font-weight: 700; }
  .total td { border-top: 2px solid #16233b; border-bottom: 0; font-weight: 800; font-size: 1.05rem; padding-top: 10px; }
  .price { font-size: 2rem; font-weight: 800; letter-spacing: -.02em; }
  .cols { display: flex; gap: 26px; }
  .cols > div { flex: 1; }
  .cta { display: inline-block; margin-top: 12px; background: #16233b; color: #fff; padding: 10px 16px; border-radius: 8px; font-weight: 700; text-decoration: none; }
  .note { font-size: .72rem; color: #737c90; margin-top: 8px; }
  footer { margin-top: 34px; border-top: 1px solid #e5e2d9; padding-top: 12px; font-size: .72rem; color: #737c90; }
  a { color: #2c6aaa; }
</style></head><body>
<header>
  <div class="brand"><span class="dot">◈</span> Milepost</div>
  <div class="meta">Trip plan<br>Generated ${esc(generated)}</div>
</header>

<h1>${esc(res.route.originLabel)} → ${esc(res.route.destinationLabel)}</h1>
<div class="sub">${esc(shortDate(q.departDate))}${q.returnDate ? ` – ${esc(shortDate(q.returnDate))}` : ''} · ${q.travelers} ${q.travelers === 1 ? 'traveler' : 'travelers'} · ${isCar ? 'Driving' : 'Flight'}</div>

<div class="badges">
  ${option.badges.map((b) => `<span class="badge">${esc(b)}</span>`).join('')}
  ${option.highlights.map((h) => `<span class="badge soft">${esc(h)}</span>`).join('')}
</div>

<h2>${isCar ? 'Your drive' : 'Your itinerary'}</h2>
${isCar ? carBlock(option) : flightBlock(option)}

<h2>Cost</h2>
<div class="price num">${money(total)}</div>
<table>${breakdown}<tr class="total"><td>${isCar ? 'Estimated all-in' : 'Total'}</td><td class="num">${money(total)}</td></tr></table>
<a class="cta" href="${esc(option.bookingUrl)}">${isCar ? 'Open driving directions' : 'Get tickets'}</a>
<div class="note">${isCar
    ? 'Estimate only — fuel figures use your car\'s EPA mileage and current regional gas prices.'
    : 'Milepost may earn a commission when you book through this link, at no extra cost to you.'}</div>

${res.destination ? destinationBlock(res) : ''}

<footer>Milepost · reputable sources, transparent ranking, no hidden markups · ${esc(option.bookingUrl)}</footer>
</body></html>`
}

function flightBlock(o: TravelOption): string {
  const f = o.flight
  if (!f) return ''
  const segs = f.segments
    .map(
      (s) => `<div class="row"><span class="k">${esc(s.flightNumber)} · ${esc(s.from.code)} → ${esc(s.to.code)}</span>
      <span class="v num">${fmtTime(s.departure)} – ${fmtTime(s.arrival)} · ${duration(s.durationMinutes)}</span></div>`,
    )
    .join('')
  const stops = f.stops === 0 ? 'Nonstop' : `${f.stops} stop${f.stops > 1 ? 's' : ''} · ${f.layovers.map((l) => `${l.minutes}m at ${l.airport.code}`).join(', ')}`
  const am = o.amenities
  const amLine = am ? `Wi-Fi: ${esc(am.wifi)} · Meal: ${esc(am.meal)} · Entertainment: ${esc(am.entertainment)} · Power: ${esc(am.power)}` : ''
  return `<div class="row"><span class="k">Airline</span><span class="v">${esc(o.provider)} · ${o.rating ? o.rating.toFixed(1) + ' ★' : ''}</span></div>
    <div class="row"><span class="k">Total travel time</span><span class="v num">${duration(o.durationMinutes)} · ${esc(stops)}</span></div>
    ${segs}
    ${amLine ? `<div class="note">${amLine}</div>` : ''}`
}

function carBlock(o: TravelOption): string {
  const c = o.car
  if (!c) return ''
  const stops = c.suggestedStops.map((s) => `<div class="row"><span class="k">Overnight stop</span><span class="v">${esc(s.city)}, ${esc(s.state)} · ${s.milesFromStart} mi in</span></div>`).join('')
  return `<div class="row"><span class="k">Vehicle</span><span class="v">${c.vehicle.year} ${esc(c.vehicle.make)} ${esc(c.vehicle.model)} · ${c.vehicle.combinedMpg} ${c.isElectric ? 'MPGe' : 'MPG'}</span></div>
    <div class="row"><span class="k">Distance</span><span class="v num">${c.distanceMiles.toLocaleString()} mi · ${esc(c.routeName)}</span></div>
    <div class="row"><span class="k">Drive time</span><span class="v num">${duration(c.driveMinutes)}</span></div>
    <div class="row"><span class="k">${c.isElectric ? 'Energy' : 'Fuel'}</span><span class="v num">${c.gallonsUsed} ${esc(c.energyUnit)} @ ${money(c.gasPricePerGallon, true)}/${esc(c.energyUnit)} · ${c.fillUps} stops</span></div>
    ${stops}`
}

function destinationBlock(res: TripSearchResponse): string {
  const d = res.destination!
  const hotels = d.lodging
    .slice(0, 3)
    .map((h) => `<div class="row"><span class="k">${esc(h.name)} · ${esc(h.area)}</span><span class="v num">${money(h.pricePerNight)}/night · ${h.rating} ★</span></div>`)
    .join('')
  const food = d.food.items
    .map((it) => `<div class="row"><span class="k">${esc(it.label)}</span><span class="v num">${money(it.amount, it.amount % 1 !== 0)}</span></div>`)
    .join('')
  return `<h2>Know before you go · ${esc(d.city)}, ${esc(d.region)}</h2>
    <div class="row"><span class="k">Safety</span><span class="v">${esc(d.advisory.title)}</span></div>
    <div class="note">${esc(d.advisory.summary)} ${esc(d.weatherNote)} — ${esc(d.advisory.source)}</div>
    <div class="cols" style="margin-top:14px">
      <div><h2 style="margin-top:0">Lodging</h2>${hotels}</div>
      <div><h2 style="margin-top:0">Daily budget</h2>${food}<div class="row"><span class="k"><b>Typical day</b></span><span class="v num">${money(d.food.perDay)}/day</span></div></div>
    </div>`
}

/** Save the report as a standalone .html file (instant download, no dialog). */
export function downloadReport(res: TripSearchResponse, option: TravelOption): void {
  const blob = new Blob([buildReportHtml(res, option)], { type: 'text/html' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = reportFileName(res)
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** Open the report in a hidden iframe and trigger print-to-PDF (popup-blocker safe). */
export function printReport(res: TripSearchResponse, option: TravelOption): void {
  const iframe = document.createElement('iframe')
  iframe.style.position = 'fixed'
  iframe.style.right = '0'
  iframe.style.bottom = '0'
  iframe.style.width = '0'
  iframe.style.height = '0'
  iframe.style.border = '0'
  iframe.srcdoc = buildReportHtml(res, option)
  iframe.onload = () => {
    const win = iframe.contentWindow
    if (win) {
      win.focus()
      win.print()
    }
    setTimeout(() => iframe.remove(), 1000)
  }
  document.body.appendChild(iframe)
}
