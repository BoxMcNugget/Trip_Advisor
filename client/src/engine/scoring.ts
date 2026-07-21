import type { TravelOption, ScoreWeights } from '../types'

// Port of the C# ScoringService: weighted, normalized "best value" ranking + badges.
// Runs client-side (no API keys needed).

const DEFAULT: ScoreWeights = { price: 0.4, time: 0.2, rating: 0.2, savings: 0.1, comfort: 0.1 }

export function normalizeWeights(w?: ScoreWeights): ScoreWeights {
  const src = w ?? DEFAULT
  const total = src.price + src.time + src.rating + src.savings + src.comfort
  if (total <= 0) return DEFAULT
  return {
    price: src.price / total,
    time: src.time / total,
    rating: src.rating / total,
    savings: src.savings / total,
    comfort: src.comfort / total,
  }
}

/** Scores and sorts options in place (best-first) and returns the average price. */
export function rankOptions(options: TravelOption[], weights?: ScoreWeights): number {
  if (options.length === 0) return 0
  const w = normalizeWeights(weights)

  const prices = options.map((o) => o.price)
  const durations = options.map((o) => o.durationMinutes)
  const minP = Math.min(...prices), maxP = Math.max(...prices)
  const minD = Math.min(...durations), maxD = Math.max(...durations)
  const avgP = prices.reduce((a, b) => a + b, 0) / prices.length

  for (const o of options) {
    const priceF = norm(o.price, minP, maxP, true)
    const timeF = norm(o.durationMinutes, minD, maxD, true)
    const ratingF = clamp(o.rating / 5, 0, 1)
    const savingsF = avgP <= 0 ? 0 : clamp((avgP - o.price) / avgP, 0, 1)
    const comfortF = comfort(o)

    const score = w.price * priceF + w.time * timeF + w.rating * ratingF + w.savings * savingsF + w.comfort * comfortF
    o.score = Math.round(score * 100)
    o.savingsVsAverage = Math.round(avgP - o.price)
    o.badges = []
  }

  assignBadges(options)
  options.sort((a, b) => b.score - a.score)
  return Math.round(avgP)
}

function norm(value: number, min: number, max: number, lowerIsBetter: boolean): number {
  if (max <= min) return 1
  const n = (value - min) / (max - min)
  return lowerIsBetter ? 1 - n : n
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))

const isNone = (s?: string) => !s || s.trim().toLowerCase() === 'none'

function comfort(o: TravelOption): number {
  let c = 1 - 0.2 * o.stops
  const a = o.amenities
  if (a) {
    if (!isNone(a.wifi)) c += 0.05
    if (!isNone(a.meal)) c += 0.05
    if (!isNone(a.entertainment)) c += 0.05
    if (!isNone(a.power)) c += 0.03
    if (a.freeBags > 0) c += 0.04
  } else {
    c = 0.6
  }
  return clamp(c, 0, 1)
}

function assignBadges(options: TravelOption[]): void {
  const best = maxBy(options, (o) => o.score)
  const cheapest = minBy(options, (o) => o.price)
  const fastest = minBy(options, (o) => o.durationMinutes)
  add(best, 'Best value')
  add(cheapest, 'Cheapest')
  add(fastest, 'Fastest')
}

const add = (o: TravelOption | null, badge: string) => {
  if (o && !o.badges.includes(badge)) o.badges.push(badge)
}

function maxBy<T>(arr: T[], f: (x: T) => number): T | null {
  return arr.reduce<T | null>((best, x) => (best === null || f(x) > f(best) ? x : best), null)
}
function minBy<T>(arr: T[], f: (x: T) => number): T | null {
  return arr.reduce<T | null>((best, x) => (best === null || f(x) < f(best) ? x : best), null)
}
