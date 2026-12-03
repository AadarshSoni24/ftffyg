// frontend/src/types/dashboard.ts

export type ForecastMode = 'dayahead' | 'fixed'

export interface DashboardParams {
  from: string
  to: string
  focus: string
  mode: ForecastMode
  cutoff: number
  horizon: number
}

export interface AlignedRow {
  t: number
  startTime: string
  settlementDate: string | null
  settlementPeriod: number | null
  actual: number | null
  forecast: number | null
  publish: number | null
  publishTime: string | null
  error: number | null
  absoluteError: number | null
  age: number | null
}

export interface DailySummary {
  date: string
  periods: number
  matched: number
  avgActual: number
  minActual: number
  maxActual: number
  avgForecast: number
  minForecast: number
  maxForecast: number
  bias: number
  mae: number
  rmse: number
  signedErrorSum: number
  absErrorSum: number
  shareOfMonthlyBias: number
}

export interface FocusPeak {
  t: number
  startTime: string
  forecast: number
}

export interface FocusStats {
  n: number
  mae: number | null
  rmse: number | null
  bias: number | null
  p90: number | null
}

export interface FocusDetails {
  date: string
  avgForecast: number | null
  avgActual: number | null
  peak: FocusPeak | null
  peakHalfHour: FocusPeak | null
  publishTimes: number[]
  publishTimesIso: string[]
  asOf: string | null
  asOfPublishTime: string | null
  asOfMs: number | null
  ages: [number, number] | null
  effectiveHorizonRange: string | null
  minHorizonHours: number | null
  maxHorizonHours: number | null
  stats: FocusStats | null
  available: number
}

export interface DashboardStats {
  n: number
  mae: number | null
  rmse: number | null
  bias: number | null
  p50: number | null
  p90: number | null
  p99: number | null
  mape: number | null
}

export interface CoverageStats {
  matched: number
  total: number
  noForecast: number
  noActual: number
}

export interface HistogramBin {
  x0: number
  x1: number
  mid: number
  count: number
}

export interface HistogramData {
  bins: HistogramBin[]
  limit: number
  width: number
}

export interface HorizonBin {
  mid: number
  from: number
  to: number
  sum: number
  n: number
  mae: number | null
}

export interface DashboardView {
  params: DashboardParams
  rows: AlignedRow[]
  stats: DashboardStats | null
  coverage: CoverageStats
  focus: FocusDetails
  daily: DailySummary[]
  histogram: HistogramData
  horizon: HorizonBin[]
  ageSpan: [number, number] | null
  insight: string
  empty: boolean
}
