import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import type { RouteInfo, TravelOption, GeoPoint } from '../types'

type Kind = 'origin' | 'dest' | 'stop'
const MARKER_COLOR: Record<Kind, string> = { origin: '#16233B', dest: '#E8931F', stop: '#B9770F' }

/**
 * A real interactive map (Leaflet + OpenStreetMap tiles — free, no API key) showing the
 * trip: markers on origin, destination, and any stops (flight layovers / driving path),
 * connected by a line, with real borders and geography from the tiles.
 */
export function RouteMap({ route, option }: { route: RouteInfo; option?: TravelOption }) {
  const elRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<L.Map | null>(null)
  const layerRef = useRef<L.LayerGroup | null>(null)

  useEffect(() => {
    if (!elRef.current || mapRef.current) return
    const map = L.map(elRef.current, { scrollWheelZoom: false, attributionControl: true })
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map)
    map.setView([39.5, -98.35], 4)
    layerRef.current = L.layerGroup().addTo(map)
    mapRef.current = map
    return () => {
      map.remove()
      mapRef.current = null
      layerRef.current = null
    }
  }, [])

  useEffect(() => {
    const map = mapRef.current
    const layer = layerRef.current
    if (!map || !layer) return
    layer.clearLayers()

    const isCar = route.mode === 'Car'
    const nonZero = (p: GeoPoint) => p.lat !== 0 || p.lon !== 0

    const points: { pt: GeoPoint; label: string; kind: Kind }[] = []
    if (nonZero(route.origin)) points.push({ pt: route.origin, label: route.originLabel, kind: 'origin' })
    if (!isCar && option?.flight) {
      for (const l of option.flight.layovers) {
        const pt = { lat: l.airport.lat, lon: l.airport.lon }
        if (nonZero(pt)) points.push({ pt, label: `${l.airport.city} (${l.airport.code}) · layover`, kind: 'stop' })
      }
    }
    if (nonZero(route.destination)) points.push({ pt: route.destination, label: route.destinationLabel, kind: 'dest' })

    // Connecting line: the real road path for driving, straight legs through stops for flights.
    const line: [number, number][] =
      isCar && route.path && route.path.length > 1
        ? route.path.map((p) => [p.lat, p.lon])
        : points.map((s) => [s.pt.lat, s.pt.lon])

    if (line.length > 1) {
      L.polyline(line, { color: '#E8931F', weight: 4, opacity: 0.9, dashArray: isCar ? undefined : '8 9' }).addTo(layer)
    }

    for (const s of points) {
      L.circleMarker([s.pt.lat, s.pt.lon], {
        radius: s.kind === 'stop' ? 6 : 8,
        color: '#ffffff',
        weight: 2,
        fillColor: MARKER_COLOR[s.kind],
        fillOpacity: 1,
      })
        .addTo(layer)
        .bindPopup(`<b>${s.label}</b>`)
    }

    if (line.length > 0) {
      map.fitBounds(L.latLngBounds(line), { padding: [42, 42], maxZoom: 8 })
    }
    // The map is sometimes laid out after this runs; recalculate its size.
    setTimeout(() => map.invalidateSize(), 60)
  }, [route, option])

  return (
    <div className="mapwrap">
      <div ref={elRef} className="leaflet-map" />
    </div>
  )
}
