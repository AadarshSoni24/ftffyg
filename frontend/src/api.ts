// frontend/src/api.ts
import type { DashboardParams, DashboardView } from './types/dashboard.ts'

const API_BASE = import.meta.env.VITE_API_URL || ''

export async function fetchDashboard(query: DashboardParams): Promise<DashboardView> {
  const params = new URLSearchParams({
    from: query.from,
    to: query.to,
    focus: query.focus,
    mode: query.mode || 'dayahead',
    cutoff: String(query.cutoff ?? 9),
    horizon: String(query.horizon ?? 24),
  })

  const url = `${API_BASE}/api/dashboard?${params.toString()}`
  const res = await fetch(url, {
    headers: {
      Accept: 'application/json',
    },
  })

  if (!res.ok) {
    throw new Error(`API error ${res.status}: ${res.statusText}`)
  }

  return (await res.json()) as DashboardView
}

export const SOURCE = {
  datasets: ['FUELHH (fuelType WIND)', 'WINDFOR'] as const,
  note: 'Official Elexon BMRS datasets: GB National Wind Generation Actuals and Day-Ahead Forecasts.',
}
