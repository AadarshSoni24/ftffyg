// frontend/src/components/Controls.jsx
import { Calendar, Clock, RotateCcw, Sliders } from 'lucide-react'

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
    { label: 'All 31 delivery days', from: MIN_DELIVERY, to: MAX_DELIVERY },
  ]

  const handleRadiogroupKeyDown = (e, currentMode) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault()
      const nextMode = currentMode === 'dayahead' ? 'fixed' : 'dayahead'
      set(nextMode === 'fixed' && params.mode !== 'fixed' ? { mode: nextMode, horizon: 24 } : { mode: nextMode })
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault()
      const prevMode = currentMode === 'dayahead' ? 'fixed' : 'dayahead'
      set(prevMode === 'fixed' && params.mode !== 'fixed' ? { mode: prevMode, horizon: 24 } : { mode: prevMode })
    }
  }

  return (
    <section
      aria-label="Analysis controls"
      className="surface-card flex flex-wrap items-end justify-between gap-x-8 gap-y-5 p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-end gap-x-8 gap-y-5">
        {/* Delivery Date Range Fieldset */}
        <fieldset className="min-w-0">
          <legend className="label flex items-center gap-1.5 text-[#15262B]">
            <Calendar size={13} className="text-[#0F766E]" aria-hidden="true" />
            <span>Delivery date range (2 Jan – 1 Feb 2026)</span>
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
                className="field num font-medium shadow-sm"
              />
              <span className="text-[#5C6A68] px-0.5" aria-hidden="true">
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
                className="field num font-medium shadow-sm"
              />
            </div>
          </div>
        </fieldset>

        {/* Forecast Vintage Mode Fieldset */}
        <fieldset>
          <legend className="label flex items-center gap-1.5 text-[#15262B]">
            <Clock size={13} className="text-[#0F766E]" aria-hidden="true" />
            <span>Forecast vintage methodology</span>
          </legend>
          <div
            className="seg mt-2.5"
            role="radiogroup"
            aria-label="Vintage methodology"
          >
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
        <div className="min-w-[240px] flex-1 sm:flex-none">
          {params.mode === 'dayahead' ? (
            <>
              <label htmlFor="cutoff-select" className="label flex items-center justify-between text-[#15262B]">
                <span>Decision cutoff (D−1)</span>
                <span className="font-mono text-[10px] text-[#5C6A68]">UTC</span>
              </label>
              <select
                id="cutoff-select"
                value={params.cutoff}
                onChange={(e) => set({ cutoff: Number(e.target.value) })}
                className="field num mt-2.5 block w-full shadow-sm cursor-pointer sm:w-[240px]"
              >
                {CUTOFFS.map((c) => (
                  <option key={c} value={c}>
                    {String(c).padStart(2, '0')}:00 UTC on D−1 {c === 9 ? '(Standard UK gate)' : ''}
                  </option>
                ))}
              </select>
            </>
          ) : (
            <>
              <div className="flex items-baseline justify-between gap-3">
                <label htmlFor="horizon-slider" className="label text-[#15262B]">
                  Forecast horizon
                </label>
                <output htmlFor="horizon-slider" className="num text-[13px] font-semibold text-[#0F766E]">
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
                    className={`focus-ring btn-press rounded px-1.5 py-0.5 font-mono text-[10px] transition-colors ${
                      params.horizon === h
                        ? 'bg-[#0F766E] font-semibold text-white'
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

      {/* Reset Defaults Action */}
      <button
        type="button"
        onClick={reset}
        className="focus-ring btn-press group inline-flex items-center gap-1.5 rounded-lg border border-[#D6D0C2] bg-white px-3.5 py-2 text-[12px] font-medium text-[#5C6A68] shadow-sm hover:border-[#15262B] hover:text-[#15262B]"
      >
        <RotateCcw
          size={13}
          className="transition-transform duration-300 group-hover:-rotate-90 text-[#0F766E]"
          aria-hidden="true"
        />
        <span>Reset defaults</span>
      </button>
    </section>
  )
}
