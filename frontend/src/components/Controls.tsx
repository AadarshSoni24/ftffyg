// frontend/src/components/Controls.tsx
import type { KeyboardEvent } from 'react'
import { Calendar, Clock, RotateCcw } from 'lucide-react'
import type { DashboardParams, ForecastMode } from '../types/dashboard.ts'

const CUTOFFS = [6, 9, 12, 15] as const
const HORIZON_PRESETS = [6, 12, 24, 36, 48] as const
export const MIN_DELIVERY = '2026-01-02'
export const MAX_DELIVERY = '2026-02-01'

function shift(iso: string, n: number): string {
  const d = new Date(`${iso}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  const s = d.toISOString().slice(0, 10)
  return s < MIN_DELIVERY ? MIN_DELIVERY : s > MAX_DELIVERY ? MAX_DELIVERY : s
}

interface ControlsProps {
  params: DashboardParams
  set: (patch: Partial<DashboardParams>) => void
  reset: () => void
}

export default function Controls({ params, set, reset }: ControlsProps) {
  const presets = [
    { label: 'Focus day', from: params.focus, to: params.focus },
    { label: 'Focus week', from: shift(params.focus, -3), to: shift(params.focus, 3) },
    { label: 'All 31 days', from: MIN_DELIVERY, to: MAX_DELIVERY },
  ]

  const handleRadiogroupKeyDown = (e: KeyboardEvent<HTMLButtonElement>, currentMode: ForecastMode) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault()
      const nextMode: ForecastMode = currentMode === 'dayahead' ? 'fixed' : 'dayahead'
      set(nextMode === 'fixed' && params.mode !== 'fixed' ? { mode: nextMode, horizon: 24 } : { mode: nextMode })
    }
  }

  return (
    <section
      aria-label="Analysis controls"
      className="body-card flex w-full flex-wrap items-end justify-between gap-x-8 gap-y-5 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-5 sm:px-8 sm:py-6 lg:px-10"
    >
      <div className="flex min-w-0 flex-1 flex-wrap items-end gap-x-8 gap-y-5">
        {/* Delivery Date Range */}
        <fieldset className="min-w-0 max-w-full">
          <legend className="label flex items-center gap-1.5">
            <Calendar size={14} className="shrink-0 text-[var(--accent-solid)]" aria-hidden="true" />
            <span>Delivery range</span>
          </legend>
          <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
            <div className="seg" role="group" aria-label="Date range quick presets">
              {presets.map((p) => {
                const on = p.from === params.from && p.to === params.to
                return (
                  <button
                    key={p.label}
                    type="button"
                    aria-pressed={on}
                    className={`seg-btn focus-ring ${on ? 'seg-on' : ''}`}
                    onClick={() => set({ from: p.from, to: p.to })}
                  >
                    {p.label}
                  </button>
                )
              })}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <label className="sr-only" htmlFor="date-from">
                From delivery date
              </label>
              <input
                id="date-from"
                type="date"
                min={MIN_DELIVERY}
                max={params.to}
                value={params.from}
                onChange={(e) => e.target.value && set({ from: e.target.value })}
                className="field num min-w-0 text-[1rem] sm:text-[0.875rem]"
              />
              <span className="px-0.5 text-[var(--text-secondary)]" aria-hidden="true">
                –
              </span>
              <label className="sr-only" htmlFor="date-to">
                To delivery date
              </label>
              <input
                id="date-to"
                type="date"
                min={params.from}
                max={MAX_DELIVERY}
                value={params.to}
                onChange={(e) => e.target.value && set({ to: e.target.value })}
                className="field num min-w-0 text-[1rem] sm:text-[0.875rem]"
              />
            </div>
          </div>
        </fieldset>

        {/* Forecast Mode */}
        <fieldset className="min-w-0 max-w-full">
          <legend className="label flex items-center gap-1.5">
            <Clock size={14} className="shrink-0 text-[var(--accent-solid)]" aria-hidden="true" />
            <span>Forecast mode</span>
          </legend>
          <div className="seg mt-2.5" role="radiogroup" aria-label="Vintage methodology">
            {(
              [
                ['dayahead', 'Day-ahead'],
                ['fixed', 'Fixed horizon'],
              ] as const
            ).map(([v, l]) => {
              const checked = params.mode === v
              return (
                <button
                  key={v}
                  type="button"
                  role="radio"
                  aria-checked={checked}
                  tabIndex={checked ? 0 : -1}
                  onKeyDown={(e) => handleRadiogroupKeyDown(e, params.mode)}
                  className={`seg-btn focus-ring ${checked ? 'seg-on' : ''}`}
                  onClick={() =>
                    set(v === 'fixed' && params.mode !== 'fixed' ? { mode: v, horizon: 24 } : { mode: v })
                  }
                >
                  {l}
                </button>
              )
            })}
          </div>
        </fieldset>

        {/* Dynamic Parameter: Cutoff or Horizon */}
        <div className="w-full min-w-0 sm:w-auto sm:min-w-[17rem]">
          {params.mode === 'dayahead' ? (
            <>
              <label htmlFor="cutoff-select" className="label block">
                Decision cutoff (D−1 UTC)
              </label>
              <select
                id="cutoff-select"
                value={params.cutoff}
                onChange={(e) => set({ cutoff: Number(e.target.value) })}
                className="field num mt-2.5 block w-full cursor-pointer text-[1rem] sm:w-[17rem] sm:text-[0.875rem]"
              >
                {CUTOFFS.map((c) => (
                  <option key={c} value={c}>
                    {String(c).padStart(2, '0')}:00 UTC on D−1 {c === 9 ? '(Standard gate)' : ''}
                  </option>
                ))}
              </select>
            </>
          ) : (
            <>
              <div className="flex items-baseline justify-between gap-3">
                <label htmlFor="horizon-slider" className="label">
                  Forecast horizon
                </label>
                <output htmlFor="horizon-slider" className="num text-[0.875rem] font-medium text-[var(--accent-text)]">
                  {params.horizon} h ahead
                </output>
              </div>
              <input
                id="horizon-slider"
                type="range"
                min="0"
                max="48"
                step="3"
                value={params.horizon}
                onChange={(e) => set({ horizon: Number(e.target.value) })}
                className="range mt-2.5 block w-full cursor-pointer"
                aria-valuemin={0}
                aria-valuemax={48}
                aria-valuenow={params.horizon}
                aria-valuetext={`${params.horizon} hours ahead`}
              />
              <div className="mt-2 flex items-center justify-between gap-1">
                {HORIZON_PRESETS.map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => set({ horizon: h })}
                    className={`focus-ring btn-press btn-card rounded px-2 py-0.5 transition-colors ${
                      params.horizon === h
                        ? 'bg-[var(--accent-solid)] text-[var(--text-inverse)]'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-inset)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {h}h
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Reset Action */}
      <button
        type="button"
        onClick={reset}
        className="focus-ring btn-press btn-card inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
      >
        <RotateCcw size={13} className="text-[var(--accent-solid)]" aria-hidden="true" />
        <span>Reset</span>
      </button>
    </section>
  )
}
