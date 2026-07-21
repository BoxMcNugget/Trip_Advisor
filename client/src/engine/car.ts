import type { TravelOption, VehicleSpec, CarEstimate, PriceBreakdown, OvernightStop } from '../types'
import type { RouteDataDto } from './sampleData'

// Port of the C# CarService fuel math. Gas cars: gallons × $/gal. EVs: kWh × $/kWh.

const KWH_PER_GAL_EQUIV = 33.7
const COST_PER_KWH = 0.16
const EV_RANGE_MILES = 240
const LODGING_PER_NIGHT = 89
const OVERNIGHT_THRESHOLD_MIN = 480

export const DEFAULT_VEHICLE: VehicleSpec = {
  year: 2019, make: 'Honda', model: 'Civic', trim: '1.5L Turbo',
  combinedMpg: 36, cityMpg: 32, highwayMpg: 42, tankGallons: 12.4,
}

export function buildCarOption(vehicle: VehicleSpec, route: RouteDataDto, gasPrice: number, roundTrip: boolean): TravelOption {
  const isEv = vehicle.tankGallons <= 0
  const distance = route.distanceMiles

  let quantity: number
  let unitPrice: number
  let unit: string
  let fuelOneWay: number
  let fillUps: number

  if (isEv) {
    const milesPerKwh = (vehicle.combinedMpg > 0 ? vehicle.combinedMpg : 100) / KWH_PER_GAL_EQUIV
    quantity = distance / Math.max(0.1, milesPerKwh)
    unitPrice = COST_PER_KWH
    unit = 'kWh'
    fuelOneWay = round2(quantity * unitPrice)
    fillUps = Math.max(0, Math.floor(distance / EV_RANGE_MILES))
  } else {
    const mpg = vehicle.combinedMpg > 0 ? vehicle.combinedMpg : 25
    quantity = distance / mpg
    unitPrice = gasPrice
    unit = 'gal'
    fuelOneWay = round2(quantity * unitPrice)
    const range = vehicle.tankGallons * mpg
    fillUps = range > 0 ? Math.max(0, Math.floor(distance / range)) : 0
  }

  const fuelRoundTrip = roundTrip ? round2(fuelOneWay * 2) : fuelOneWay
  const stops: OvernightStop[] = route.driveMinutes >= OVERNIGHT_THRESHOLD_MIN ? route.overnightStops : []

  const estimate: CarEstimate = {
    vehicle,
    distanceMiles: Math.round(distance),
    driveMinutes: route.driveMinutes,
    gallonsUsed: round1(quantity),
    gasPricePerGallon: round2(unitPrice),
    energyUnit: unit,
    isElectric: isEv,
    fuelCostOneWay: fuelOneWay,
    fuelCostRoundTrip: fuelRoundTrip,
    fillUps,
    routeName: route.routeName,
    suggestedStops: stops,
  }

  const lodging = stops.length * LODGING_PER_NIGHT
  const breakdown: PriceBreakdown = {
    lines: [
      { label: `Fuel (${round1(quantity)} ${unit}${roundTrip ? ', each way' : ''})`, amount: fuelRoundTrip, included: false },
      { label: `Suggested ${stops.length} night lodging`, amount: lodging, included: stops.length === 0 },
      { label: 'Tolls', amount: 0, included: true },
    ],
    total: fuelRoundTrip + lodging,
  }

  const highlights = ['Door to door', 'No baggage fees']
  if (stops.length > 0) highlights.push(`${stops.length + 1}-day drive`)

  return {
    id: 'drive',
    mode: 'Car',
    provider: 'Your car',
    providerCode: vehicle.make,
    providerColor: '#16233B',
    price: fuelRoundTrip,
    currency: 'USD',
    durationMinutes: route.driveMinutes,
    rating: 0,
    ratingCount: 0,
    stops: stops.length,
    car: estimate,
    priceBreakdown: breakdown,
    bookingUrl: buildDirections(route),
    highlights,
    score: 0,
    savingsVsAverage: 0,
    badges: [],
  }
}

const round1 = (n: number) => Math.round(n * 10) / 10
const round2 = (n: number) => Math.round(n * 100) / 100

const buildDirections = (r: RouteDataDto) =>
  'https://www.google.com/maps/dir/?api=1' +
  `&origin=${encodeURIComponent(r.originLabel)}` +
  `&destination=${encodeURIComponent(r.destinationLabel)}&travelmode=driving`
