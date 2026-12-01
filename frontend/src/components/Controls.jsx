// frontend/src/components/Controls.jsx
import { Calendar, Clock, RotateCcw } from 'lucide-react'

const CUTOFFS = [6, 9, 12, 15]
const HORIZON_PRESETS = [6, 12, 24, 36, 48]
export const MIN_DELIVERY = '2026-01-02'
export const MAX_DELIVERY = '2026-02-01'

function shift(iso, n) {
  const d = new Date(iso + 'T00:00:00Z')
  d.setUTCDate(d.getUTCDate() + n)
  const s = d.toISOString().slice(0, 10)
  return s < MIN_DELIVERY ? MIN_DELIVERY : s > MAX_DELIVERY ? MAX_DELIVERY : s
}

export default function Controls({ params, set, reset }) {
  const presets = [
    { label: 'Focus day', from: params.focus, to: params.focus },
    { label: 'Focus week', from: shift(params.focus, -3), to: shift(params.focus, 3) },
    { label: 'All 31 days', from: MIN_DELIVERY, to: MAX_DELIVERY },
  ]

  const handleRadiogroupKeyDown = (e, currentMode) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault()
      const nextMode = currentMode === 'dayahead' ? 'fixed' : 'dayahead'
      set(nextMode === 'fixed' && params.mode !== 'fixed' ? { mode: nextMode, horizon: 24 } : { mode: nextMode })
    }
  }

  return (
    <section
      aria-label="Analysis controls"
      className="body-card flex w-full flex-wrap items-end justify-between gap-x-8 gap-y-5 border-b border-[#D6D0C2] bg-[#FBFAF6] px-5 py-6 sm:px-8 lg:px-10"
    >
      <div className="flex flex-wrap items-end gap-x-8 gap-y-5">
        {/* Delivery Date Range */}
        <fieldset className="min-w-0">
          <legend className="label flex items-center gap-1.5">
            <Calendar size={14} className="text-[#0F766E]" aria-hidden="true" />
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

            <div className="flex items-center gap-1.5">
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
                className="field num text-[16px] sm:text-[14px]"
              />
              <span className="px-0.5 text-[#5C6A68]" aria-hidden="true">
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
                className="field num text-[16px] sm:text-[14px]"
              />
            </div>
          </div>
        </fieldset>

        {/* Forecast Vintage Mode */}
        <fieldset>
          <legend className="label flex items-center gap-1.5">
            <Clock size={14} className="text-[#0F766E]" aria-hidden="true" />
            <span>Forecast mode</span>
          </legend>
          <div className="seg mt-2.5" role="radiogroup" aria-label="Vintage methodology">
            {[
              ['dayahead', 'Day-ahead'],
              ['fixed', 'Fixed horizon'],
            ].map(([v, l]) => {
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
        <div className="min-w-[270px] flex-1 sm:flex-none">
          {params.mode === 'dayahead' ? (
            <>
              <label htmlFor="cutoff-select" className="label block">
                Decision cutoff (D−1 UTC)
              </label>
              <select
                id="cutoff-select"
                value={params.cutoff}
                onChange={(e) => set({ cutoff: Number(e.target.value) })}
                className="field num mt-2.5 block w-full cursor-pointer text-[16px] sm:w-[270px] sm:text-[14px]"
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
                <output htmlFor="horizon-slider" className="num text-[14px] font-medium text-[#0F766E]">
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
                        ? 'bg-[#0F766E] text-white'
                        : 'text-[#5C6A68] hover:bg-[#EAE6DA] hover:text-[#15262B]'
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
        className="focus-ring btn-press btn-card inline-flex items-center gap-1.5 rounded-lg border border-[#D6D0C2] bg-white px-3.5 py-2 text-[#5C6A68] shadow-xs hover:border-[#15262B] hover:text-[#15262B]"
      >
        <RotateCcw size={13} className="text-[#0F766E]" aria-hidden="true" />
        <span>Reset</span>
      </button>
    </section>
  )
}
