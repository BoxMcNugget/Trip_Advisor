export type Step = 'trip' | 'compare' | 'review'
export type Theme = 'light' | 'dark'

/** The four adjustable ranking sliders (percentages). Savings is held constant server-side. */
export interface Weights4 {
  price: number
  time: number
  rating: number
  comfort: number
}
