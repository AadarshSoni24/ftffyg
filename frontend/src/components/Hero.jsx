// frontend/src/components/Hero.jsx
import { useState } from 'react'
import WindField from './WindField.jsx'
import { dayMs } from '../lib/analysis.js'
import { full, hm, hours, longDate, mw, dayShort, signedMw } from '../lib/format.js'

const MAX = 22000

export default function Hero({ view, params, onFocus, modeLabel }) {
  const { focus, daily = [] } = view
  const d = longDate(dayMs(params.focus))
  const pubs = focus?.publishTimesIso || focus?.publishTimes || []
  const asOf = focus?.asOfPublishTime || focus?.asOf || (pubs.length ? pubs[pubs.length - 1] : null)
  const [hoveredDay, setHoveredDay] = useState(null)

  const handleDayKeyDown = (e, index) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault()
      const nextIdx = Math.min(daily.length - 1, index + 1)
      onFocus(daily[nextIdx].date)
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault()
      const prevIdx = Math.max(0, index - 1)
      onFocus(daily[prevIdx].date)
    } else if (e.key === 'Home') {
      e.preventDefault()
      onFocus(daily[0].date)
    } else if (e.key === 'End') {
      e.preventDefault()
      onFocus(daily[daily.length - 1].date)
    }
  }

  return (
    <section
      className="surface-card grid grid-cols-[minmax(0,1fr)] overflow-hidden rounded-2xl border border-[#D6D0C2] bg-[#E9ECE4]"
      aria-label="Selected delivery day overview and 31-day timeline"
    >
      <div className="pointer-events-none min-w-0 overflow-hidden [grid-area:1/1]" aria-hidden="true">
        <WindField />
      </div>

      <div className="relative min-w-0 [grid-area:1/1] flex flex-col gap-8 p-6 sm:p-8 lg:p-10">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[1.3fr_1fr] lg:items-end">
          <div>
            <div className="flex items-center gap-2">
              <span className="eyebrow">Focus delivery day</span>
              <span className="rounded-full bg-[#15262B]/10 px-2 py-0.5 font-mono text-[10px] text-[#15262B]">
                {params.focus}
              </span>
            </div>
            <h2 className="mt-2.5 display text-[42px] leading-[1.05] text-[#15262B] sm:text-[60px]">
              {d.dow} {d.day} {d.month}
              <span className="italic text-[#6F7F7A]"> {d.year}</span>
            </h2>

            <div className="mt-8 flex flex-wrap items-end gap-x-10 gap-y-6">
              <div>
                <p className="text-[13px] font-medium text-[#5C6A68]">Average forecast</p>
                <p className="display num mt-1 text-[52px] font-light leading-none text-[#0F5F58] sm:text-[56px]">
                  {mw(focus?.avgForecast)}
                  <span className="ml-1.5 text-[16px] font-normal text-[#5C6A68]">MW</span>
                </p>
                <p className="mt-2 text-[12px] text-[#5C6A68]">
                  {focus?.available ? `Mean of ${focus.available} half-hourly forecasts` : 'No eligible forecasts'}
                </p>
              </div>

              <div>
                <p className="text-[13px] font-medium text-[#5C6A68]">Actual average</p>
                <p className="display num mt-1 text-[34px] leading-none text-[#A8610F]">
                  {mw(focus?.avgActual)}
                  <span className="ml-1 text-[14px] font-normal text-[#5C6A68]">MW</span>
                </p>
                <p className="mt-2 text-[12px] text-[#5C6A68]">
                  {focus?.avgActual != null ? 'Metered, known after delivery' : 'No metered values'}
                </p>
              </div>

              <div>
                <p className="text-[13px] font-medium text-[#5C6A68]">Peak half-hour forecast</p>
                <p className="display num mt-1 text-[34px] leading-none text-[#15262B]">
                  {mw(focus?.peak?.forecast)}
                  <span className="ml-1 text-[14px] font-normal text-[#5C6A68]">MW</span>
                </p>
                <p className="mt-2 text-[12px] text-[#5C6A68]">
                  {focus?.peak ? `at ${hm(focus.peak.t || dayMs(focus.peak.startTime))} UTC` : 'Unavailable'}
                </p>
              </div>
            </div>
          </div>

          <dl className="grid gap-4 rounded-xl border border-[#D6D0C2] bg-[#FBFAF6]/90 p-5 text-[13px] shadow-sm backdrop-blur-xs">
            <div className="flex items-center justify-between gap-3">
              <dt className="eyebrow">Decision context</dt>
              <dd className="rounded-md border border-[#0F5F58]/30 bg-[#0F5F58]/5 px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#0F5F58]">
                {modeLabel}
              </dd>
            </div>
            <div>
              <dt className="text-[#5C6A68]">As of publish time</dt>
              <dd className="num mt-0.5 text-[15px] font-semibold text-[#15262B]">
                {asOf ? full(asOf) : 'No eligible forecast'}
              </dd>
              {pubs.length > 1 && (
                <dd className="mt-1 text-[12px] text-[#5C6A68]">
                  Latest of {pubs.length} forecast runs used across this day’s half-hours
                </dd>
              )}
            </div>
            <div className="grid grid-cols-2 gap-4 border-t border-[#E4DFD2] pt-4">
              <div>
                <dt className="text-[#5C6A68]">Effective horizon</dt>
                <dd className="num mt-0.5 font-semibold text-[#15262B]">
                  {focus?.effectiveHorizonRange || (focus?.ages ? `${hours(focus.ages[0])} – ${hours(focus.ages[1])}` : '—')}
                </dd>
              </div>
              <div>
                <dt className="text-[#5C6A68]">Day MAE (observed)</dt>
                <dd className="num mt-0.5 font-semibold text-[#15262B]">
                  {focus?.stats ? `${mw(focus.stats.mae)} MW` : '—'}
                </dd>
              </div>
            </div>
          </dl>
        </div>

        {/* 31-Day Timeline Focus Selector */}
        <div className="relative">
          <div className="mb-2 flex items-baseline justify-between gap-3">
            <p className="eyebrow">
              January 2026 decision deliveries (2 Jan – 1 Feb 2026) · daily average · choose focus day
            </p>
            <p className="hidden items-center gap-3 text-[12px] text-[#5C6A68] sm:flex">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2 rounded-[2px] bg-[#14B8A6]/80" />
                <span>Forecast</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-0.5 w-3 rounded bg-[#B86B12]" />
                <span>Actual</span>
              </span>
            </p>
          </div>

          {/* Hover / Focus preview tooltip card */}
          {hoveredDay && (
            <div
              className="pointer-events-none absolute -top-14 z-20 -translate-x-1/2 rounded-lg border border-[#15262B]/10 bg-[#15262B] px-3 py-1.5 text-[11px] font-medium text-white shadow-lg transition-all"
              style={{
                left: `${Math.max(10, Math.min(90, ((daily.findIndex((d) => d.date === hoveredDay.date) + 0.5) / daily.length) * 100))}%`,
              }}
              role="tooltip"
            >
              <div className="flex items-center gap-2">
                <span className="font-semibold text-[#14B8A6]">{dayShort(dayMs(hoveredDay.date))}</span>
                <span>Forecast: {mw(hoveredDay.avgForecast ?? hoveredDay.forecast)} MW</span>
                {hoveredDay.avgActual != null && (
                  <span className="text-[#FFC278]">Act: {mw(hoveredDay.avgActual ?? hoveredDay.actual)} MW</span>
                )}
              </div>
            </div>
          )}

          <div
            className="flex h-[82px] items-end gap-[3px] rounded-lg bg-[#FBFAF6]/40 p-1.5 border border-[#D6D0C2]/50"
            role="toolbar"
            aria-label="31-day timeline focus selector. Use left and right arrow keys to navigate days."
          >
            {daily.map((day, idx) => {
              const fc = day.avgForecast ?? day.forecast
              const act = day.avgActual ?? day.actual
              const sel = day.date === params.focus
              const inRange = day.date >= params.from && day.date <= params.to
              const fh = fc ? (fc / MAX) * 100 : 0
              const ah = act ? (act / MAX) * 100 : null
              const isFeb = day.date.startsWith('2026-02')

              return (
                <button
                  key={day.date}
                  type="button"
                  tabIndex={sel ? 0 : -1}
                  onKeyDown={(e) => handleDayKeyDown(e, idx)}
                  onClick={() => onFocus(day.date)}
                  onMouseEnter={() => setHoveredDay(day)}
                  onMouseLeave={() => setHoveredDay(null)}
                  onFocus={() => setHoveredDay(day)}
                  onBlur={() => setHoveredDay(null)}
                  aria-pressed={sel}
                  aria-label={`${day.date}: average forecast ${mw(fc)} MW, actual ${mw(act)} MW`}
                  className={`focus-ring group/bar relative flex h-full min-w-0 flex-1 flex-col justify-end rounded-[4px] transition-all duration-150 ${
                    sel
                      ? 'bg-[#15262B]/15 ring-1 ring-[#0F766E]'
                      : 'hover:bg-[#15262B]/[0.08] active:scale-95'
                  }`}
                >
                  <span
                    className={`mx-auto w-[76%] rounded-t-[3px] transition-all duration-150 ${
                      sel
                        ? 'bg-[#0F766E]'
                        : inRange
                        ? 'bg-[#14B8A6]/75 group-hover/bar:bg-[#14B8A6]'
                        : 'bg-[#14B8A6]/30'
                    }`}
                    style={{ height: `${Math.max(fh, 4)}%` }}
                  />
                  {ah != null && (
                    <span
                      className="pointer-events-none absolute left-[6%] right-[6%] h-[2.5px] rounded bg-[#B86B12] shadow-xs"
                      style={{ bottom: `${ah}%` }}
                    />
                  )}
                </button>
              )
            })}
          </div>

          <div className="mt-1.5 flex gap-[3px] text-[10px] text-[#5C6A68]" aria-hidden="true">
            {daily.map((day, i) => {
              const isFeb = day.date.startsWith('2026-02')
              const dayLabel = isFeb ? '1 Feb' : `${Number(day.date.slice(8))}`
              const isSel = day.date === params.focus
              return (
                <span
                  key={day.date}
                  className={`num min-w-0 flex-1 text-center font-medium ${
                    isSel ? 'font-bold text-[#15262B] underline decoration-[#0F766E] decoration-2' : ''
                  } ${!isSel && i % 2 !== 0 && !isFeb ? 'max-sm:invisible' : ''}`}
                >
                  {dayLabel}
                </span>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
