// Mirrors the C# models in server/Models. The API serializes camelCase with
// enums as strings, so these line up 1:1 with the JSON on the wire.

export type TravelMode = 'Flight' | 'Car'
export type CabinClass = 'Economy' | 'PremiumEconomy' | 'Business' | 'First'

export interface ScoreWeights {
  price: number
  time: number
  rating: number
  savings: number
  comfort: number
}

export interface VehicleSelection {
  year: number
  make: string
  model: string
}

export interface GeoPoint {
  lat: number
  lon: number
}

export interface TripQuery {
  origin: string
  destination: string
  departDate?: string | null
  returnDate?: string | null
  travelers: number
  mode: TravelMode
  cabin: CabinClass
  weights?: ScoreWeights
  vehicle?: VehicleSelection
}

export interface Airport {
  code: string
  name: string
  city: string
  lat: number
  lon: number
}

export interface FlightSegment {
  carrier: string
  carrierCode: string
  flightNumber: string
  aircraft: string
  from: Airport
  to: Airport
  departure: string
  arrival: string
  durationMinutes: number
}

export interface Layover {
  airport: Airport
  minutes: number
}

export interface FlightItinerary {
  segments: FlightSegment[]
  layovers: Layover[]
  stops: number
  totalDurationMinutes: number
  overnight: boolean
}

export interface Amenities {
  wifi: string
  entertainment: string
  meal: string
  power: string
  freeBags: number
}

export interface VehicleSpec {
  year: number
  make: string
  model: string
  trim: string
  combinedMpg: number
  cityMpg: number
  highwayMpg: number
  tankGallons: number
}

export interface OvernightStop {
  city: string
  state: string
  milesFromStart: number
  legMinutes: number
}

export interface CarEstimate {
  vehicle: VehicleSpec
  distanceMiles: number
  driveMinutes: number
  gallonsUsed: number
  gasPricePerGallon: number
  energyUnit: string
  isElectric: boolean
  fuelCostOneWay: number
  fuelCostRoundTrip: number
  fillUps: number
  routeName: string
  suggestedStops: OvernightStop[]
}

export interface PriceLine {
  label: string
  amount: number
  included: boolean
}

export interface PriceBreakdown {
  lines: PriceLine[]
  total: number
}

export interface TravelOption {
  id: string
  mode: TravelMode
  provider: string
  providerCode: string
  providerColor: string
  price: number
  currency: string
  durationMinutes: number
  rating: number
  ratingCount: number
  stops: number
  flight?: FlightItinerary
  car?: CarEstimate
  amenities?: Amenities
  priceBreakdown?: PriceBreakdown
  bookingUrl: string
  highlights: string[]
  score: number
  savingsVsAverage: number
  badges: string[]
}

export interface RouteInfo {
  mode: TravelMode
  origin: GeoPoint
  destination: GeoPoint
  originLabel: string
  destinationLabel: string
  distanceMiles: number
  routeName: string
  path?: GeoPoint[]
}

export interface LodgingOption {
  name: string
  area: string
  rating: number
  reviews: number
  pricePerNight: number
  note: string
}

export interface FoodItem {
  label: string
  amount: number
}

export interface FoodEstimate {
  items: FoodItem[]
  perDay: number
}

export interface SafetyAdvisory {
  level: number
  title: string
  summary: string
  source: string
  updatedText: string
}

export interface DestinationOverview {
  city: string
  region: string
  avgHotelPerNight: number
  foodPerDay: number
  weatherNote: string
  advisory: SafetyAdvisory
  lodging: LodgingOption[]
  food: FoodEstimate
}

export interface PricePoint {
  date: string
  price: number
}

export interface PriceInsights {
  lowestPrice?: number
  priceLevel?: string // "low" | "typical" | "high"
  typicalRange?: [number, number]
  history: PricePoint[]
}

export interface TripSearchResponse {
  query: TripQuery
  route: RouteInfo
  options: TravelOption[]
  averagePrice: number
  weights: ScoreWeights
  destination?: DestinationOverview
  priceInsights?: PriceInsights
}
