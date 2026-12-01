// frontend/src/components/Hero.jsx
import { useState } from 'react'
import { dayMs } from '../lib/analysis.js'
import { full, hm, hours, longDate, mw, dayShort } from '../lib/format.js'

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
      className="hero-reveal surface-card relative grid grid-cols-[minmax(0,1fr)] overflow-hidden rounded-2xl border border-[#D6D0C2] bg-[#E9ECE4]"
      aria-label="Selected delivery day overview and 31-day timeline"
    >
      {/* Rule 13: Real, high-quality UK offshore wind farm photography with readable contrast scrim */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <img
          src="/uk-wind-hero.jpg"
          alt=""
          className="h-full w-full object-cover object-center opacity-55"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(100deg, rgba(241, 238, 231, 0.96) 0%, rgba(241, 238, 231, 0.88) 52%, rgba(241, 238, 231, 0.62) 100%)',
          }}
        />
      </div>

      <div className="relative min-w-0 flex flex-col gap-8 p-6 sm:p-8 lg:p-10">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[1.35fr_1fr] lg:items-end">
          <div>
            <p className="eyebrow">Focus delivery day</p>
            {/* Rule 4 & 10: Straight title, no italics, balanced multi-line wrap */}
            <h2 className="hero-title mt-2 text-[#15262B]">
              {d.dow} {d.day} {d.month} {d.year}
            </h2>

            <div className="mt-7 flex flex-wrap items-end gap-x-10 gap-y-5">
              <div>
                <p className="body-card text-[#5C6A68]">Average forecast</p>
                <p className="kpi-hero num mt-1 text-[#0F5F58]">
                  {mw(focus?.avgForecast)}
                  <span className="ml-1.5 text-[15px] font-normal text-[#5C6A68]">MW</span>
                </p>
                <p className="mt-1.5 text-[13px] text-[#5C6A68]">
                  {focus?.available ? `Mean of ${focus.available} half-hourly forecasts` : 'No eligible forecasts'}
                </p>
              </div>

              <div>
                <p className="body-card text-[#5C6A68]">Actual average</p>
                <p className="kpi-value num mt-1 text-[#A8610F]">
                  {mw(focus?.avgActual)}
                  <span className="ml-1 text-[14px] font-normal text-[#5C6A68]">MW</span>
                </p>
                <p className="mt-1.5 text-[13px] text-[#5C6A68]">
                  {focus?.avgActual != null ? 'Metered after delivery' : 'No metered values'}
                </p>
              </div>

              <div>
                <p className="body-card text-[#5C6A68]">Peak half-hour forecast</p>
                <p className="kpi-value num mt-1 text-[#15262B]">
                  {mw(focus?.peak?.forecast)}
                  <span className="ml-1 text-[14px] font-normal text-[#5C6A68]">MW</span>
                </p>
                <p className="mt-1.5 text-[13px] text-[#5C6A68]">
                  {focus?.peak ? `at ${hm(focus.peak.t || dayMs(focus.peak.startTime))} UTC` : 'Unavailable'}
                </p>
              </div>
            </div>
          </div>

          {/* Card inside Hero: Rule 2 (card title 17px < section title), Rule 5 (card text 14px) */}
          <dl className="body-card grid gap-4 rounded-xl border border-[#D6D0C2] bg-[#FBFAF6]/95 p-5 shadow-xs backdrop-blur-xs">
            <div className="flex items-baseline justify-between gap-3">
              <dt className="card-title text-[#15262B]">Decision context</dt>
              <dd className="text-[13px] font-medium text-[#0F5F58]">{modeLabel}</dd>
            </div>
            <div>
              <dt className="text-[#5C6A68]">As of publish time</dt>
              <dd className="num mt-0.5 font-medium text-[#15262B]">
                {asOf ? full(asOf) : 'No eligible forecast'}
              </dd>
              {pubs.length > 1 && (
                <dd className="mt-1 text-[13px] text-[#5C6A68]">
                  Latest of {pubs.length} forecast runs used across this day
                </dd>
              )}
            </div>
            <div className="grid grid-cols-2 gap-4 border-t border-[#E4DFD2] pt-3.5">
              <div>
                <dt className="text-[#5C6A68]">Effective horizon</dt>
                <dd className="num mt-0.5 font-medium text-[#15262B]">
                  {focus?.effectiveHorizonRange || (focus?.ages ? `${hours(focus.ages[0])} – ${hours(focus.ages[1])}` : '—')}
                </dd>
              </div>
              <div>
                <dt className="text-[#5C6A68]">Day MAE</dt>
                <dd className="num mt-0.5 font-medium text-[#15262B]">
                  {focus?.stats ? `${mw(focus.stats.mae)} MW` : '—'}
                </dd>
              </div>
            </div>
          </dl>
        </div>

        {/* 31-Day Timeline Focus Selector */}
        <div className="relative">
          <div className="mb-2.5 flex flex-wrap items-baseline justify-between gap-3">
            <p className="eyebrow">
              Daily average (2 Jan – 1 Feb 2026) · select focus day
            </p>
            <p className="hidden items-center gap-4 text-[13px] text-[#5C6A68] sm:flex">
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

          {hoveredDay && (
            <div
              className="pointer-events-none absolute -top-12 z-20 -translate-x-1/2 rounded-lg border border-[#15262B]/10 bg-[#15262B] px-3 py-1.5 text-[12px] text-white shadow-lg"
              style={{
                left: `${Math.max(10, Math.min(90, ((daily.findIndex((d) => d.date === hoveredDay.date) + 0.5) / daily.length) * 100))}%`,
              }}
              role="tooltip"
            >
              <div className="flex items-center gap-2.5 whitespace-nowrap">
                <span className="font-medium text-[#14B8A6]">{dayShort(dayMs(hoveredDay.date))}</span>
                <span>Fc: {mw(hoveredDay.avgForecast ?? hoveredDay.forecast)} MW</span>
                {hoveredDay.avgActual != null && (
                  <span className="text-[#FFC278]">Act: {mw(hoveredDay.avgActual ?? hoveredDay.actual)} MW</span>
                )}
              </div>
            </div>
          )}

          <div
            className="flex h-[82px] items-end gap-[3px] rounded-lg border border-[#D6D0C2]/70 bg-[#FBFAF6]/80 p-1.5"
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
                  className={`focus-ring group/bar relative flex h-full min-w-0 flex-1 flex-col justify-end rounded-[4px] transition-colors duration-150 ${
                    sel
                      ? 'bg-[#15262B]/15 ring-1 ring-[#0F766E]'
                      : 'hover:bg-[#15262B]/[0.08]'
                  }`}
                >
                  <span
                    className={`mx-auto w-[76%] rounded-t-[3px] transition-colors duration-150 ${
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
                      className="pointer-events-none absolute left-[6%] right-[6%] h-[2.5px] rounded bg-[#B86B12]"
                      style={{ bottom: `${ah}%` }}
                    />
                  )}
                </button>
              )
            })}
          </div>

          <div className="mt-1.5 flex gap-[3px] text-[11px] text-[#5C6A68]" aria-hidden="true">
            {daily.map((day, i) => {
              const isFeb = day.date.startsWith('2026-02')
              const dayLabel = isFeb ? '1 Feb' : `${Number(day.date.slice(8))}`
              const isSel = day.date === params.focus
              return (
                <span
                  key={day.date}
                  className={`num min-w-0 flex-1 text-center ${
                    isSel ? 'font-medium text-[#15262B] underline decoration-[#0F766E] decoration-2' : ''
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
