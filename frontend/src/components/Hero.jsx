// frontend/src/components/Hero.jsx
import { useState } from 'react'
import { ArrowDown, ArrowRight } from 'lucide-react'
import Header from './Header.jsx'
import { BlurText, CountUp, SpotlightCard } from './MotionPrimitives.jsx'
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
      className="relative flex min-h-dvh w-full flex-col overflow-hidden bg-[#122227] text-[#FBFAF6]"
      aria-label="Selected delivery day overview and 31-day timeline"
    >
      {/* Full-bleed UK offshore wind photography + center-slit Reveal Hero */}
      <div className="hero-image-reveal pointer-events-none absolute inset-0" aria-hidden="true">
        <img
          src="/uk-wind-hero.jpg"
          alt=""
          className="h-full w-full object-cover object-center"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(100deg, rgba(13, 27, 32, 0.88) 0%, rgba(13, 27, 32, 0.66) 50%, rgba(13, 27, 32, 0.42) 100%)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(13, 27, 32, 0.56) 0%, transparent 25%, rgba(13, 27, 32, 0.68) 100%)',
          }}
        />
      </div>

      {/* Full-viewport vertical flex column: Header top, Hero KPIs centered, 31-day strip + scroll cue anchored bottom */}
      <div className="hero-content-reveal relative flex w-full flex-1 flex-col justify-between gap-8 px-5 py-6 sm:px-8 lg:px-10 lg:py-8">
        <Header variant="hero" />

        <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[1.35fr_1fr] lg:items-end lg:gap-12">
          <div>
            <p className="eyebrow text-[#9EDAD1]">Focus delivery day · 2 Jan – 1 Feb 2026 (UTC)</p>
            <h2 className="hero-title mt-3 text-[#FBFAF6]">
              <BlurText text={`${d.dow} ${d.day} ${d.month} ${d.year}`} baseDelay={240} stagger={50} />
            </h2>

            <div className="mt-8 flex flex-wrap items-end gap-x-12 gap-y-5">
              <div>
                <p className="body-card text-[#C4D3D0]">Average forecast</p>
                <p className="kpi-hero num mt-1 text-[#5EEAD4]">
                  <CountUp value={focus?.avgForecast} />
                  <span className="ml-1.5 text-[15px] font-normal text-[#C4D3D0]">MW</span>
                </p>
                <p className="mt-1.5 text-[13px] text-[#C4D3D0]">
                  {focus?.available ? `Mean of ${focus.available} half-hourly forecasts` : 'No eligible forecasts'}
                </p>
              </div>

              <div>
                <p className="body-card text-[#C4D3D0]">Actual average</p>
                <p className="kpi-value num mt-1 text-[#FBBF24]">
                  <CountUp value={focus?.avgActual} />
                  <span className="ml-1 text-[14px] font-normal text-[#C4D3D0]">MW</span>
                </p>
                <p className="mt-1.5 text-[13px] text-[#C4D3D0]">
                  {focus?.avgActual != null ? 'Metered after delivery' : 'No metered values'}
                </p>
              </div>

              <div>
                <p className="body-card text-[#C4D3D0]">Peak half-hour forecast</p>
                <p className="kpi-value num mt-1 text-white">
                  <CountUp value={focus?.peak?.forecast} />
                  <span className="ml-1 text-[14px] font-normal text-[#C4D3D0]">MW</span>
                </p>
                <p className="mt-1.5 text-[13px] text-[#C4D3D0]">
                  {focus?.peak ? `at ${hm(focus.peak.t || dayMs(focus.peak.startTime))} UTC` : 'Unavailable'}
                </p>
              </div>
            </div>

            <div className="mt-8">
              <a
                href="#analysis-controls"
                className="focus-ring-light btn-press btn-arrow btn-outside inline-flex items-center gap-2 rounded-full bg-[#FBFAF6] px-5 py-2.5 text-[#15262B] shadow-md hover:bg-white"
              >
                <span>Inspect full analysis</span>
                <ArrowRight size={15} className="arrow-icon" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Decision Context liquid-glass card */}
          <SpotlightCard
            as="dl"
            spotlightColor="rgba(94, 234, 212, 0.14)"
            className="body-card rounded-xl border border-white/15 bg-[#0F1F24]/75 p-6 text-[#FBFAF6] shadow-xl backdrop-blur-md"
          >
            <div className="grid gap-4">
              <div className="flex items-baseline justify-between gap-3">
                <dt className="card-title text-white">Decision context</dt>
                <dd className="text-[13px] font-medium text-[#5EEAD4]">{modeLabel}</dd>
              </div>
              <div>
                <dt className="text-[#B7C8C5]">As of publish time</dt>
                <dd className="num mt-0.5 font-medium text-white">
                  {asOf ? full(asOf) : 'No eligible forecast'}
                </dd>
                {pubs.length > 1 && (
                  <dd className="mt-1 text-[13px] text-[#B7C8C5]">
                    Latest of {pubs.length} forecast runs used across this day
                  </dd>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4 border-t border-white/15 pt-3.5">
                <div>
                  <dt className="text-[#B7C8C5]">Effective horizon</dt>
                  <dd className="num mt-0.5 font-medium text-white">
                    {focus?.effectiveHorizonRange || (focus?.ages ? `${hours(focus.ages[0])} – ${hours(focus.ages[1])}` : '—')}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#B7C8C5]">Day MAE</dt>
                  <dd className="num mt-0.5 font-medium text-white">
                    {focus?.stats ? `${mw(focus.stats.mae)} MW` : '—'}
                  </dd>
                </div>
              </div>
            </div>
          </SpotlightCard>
        </div>

        {/* Bottom-anchored 31-Day Timeline Focus Selector + Scroll cue */}
        <div className="relative">
          <div className="mb-2.5 flex flex-wrap items-baseline justify-between gap-3">
            <p className="eyebrow text-[#C4D3D0]">
              Daily average (2 Jan – 1 Feb 2026) · select focus day
            </p>
            <p className="hidden items-center gap-4 text-[13px] text-[#D6E2E0] sm:flex">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2 rounded-[2px] bg-[#2DD4BF]" />
                <span>Forecast</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-0.5 w-3 rounded bg-[#FBBF24]" />
                <span>Actual</span>
              </span>
            </p>
          </div>

          {hoveredDay && (
            <div
              className="pointer-events-none absolute -top-12 z-20 -translate-x-1/2 rounded-lg border border-white/15 bg-[#0F1F24]/95 px-3 py-1.5 text-[12px] text-white shadow-xl backdrop-blur-md"
              style={{
                left: `${Math.max(10, Math.min(90, ((daily.findIndex((d) => d.date === hoveredDay.date) + 0.5) / daily.length) * 100))}%`,
              }}
              role="tooltip"
            >
              <div className="flex items-center gap-2.5 whitespace-nowrap">
                <span className="font-medium text-[#5EEAD4]">{dayShort(dayMs(hoveredDay.date))}</span>
                <span>Fc: {mw(hoveredDay.avgForecast ?? hoveredDay.forecast)} MW</span>
                {hoveredDay.avgActual != null && (
                  <span className="text-[#FBBF24]">Act: {mw(hoveredDay.avgActual ?? hoveredDay.actual)} MW</span>
                )}
              </div>
            </div>
          )}

          <div
            className="flex h-[82px] items-end gap-[3px] rounded-xl border border-white/15 bg-[#0F1F24]/60 p-2 backdrop-blur-md"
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
                  className={`focus-ring-light group/bar relative flex h-full min-w-0 flex-1 flex-col justify-end rounded-[4px] transition-colors duration-150 ${
                    sel
                      ? 'bg-white/20 ring-1 ring-[#5EEAD4]'
                      : 'hover:bg-white/10'
                  }`}
                >
                  <span
                    className={`mx-auto w-[76%] rounded-t-[3px] transition-colors duration-150 ${
                      sel
                        ? 'bg-[#5EEAD4]'
                        : inRange
                        ? 'bg-[#2DD4BF]/75 group-hover/bar:bg-[#2DD4BF]'
                        : 'bg-[#2DD4BF]/30'
                    }`}
                    style={{ height: `${Math.max(fh, 4)}%` }}
                  />
                  {ah != null && (
                    <span
                      className="pointer-events-none absolute left-[6%] right-[6%] h-[2.5px] rounded bg-[#FBBF24]"
                      style={{ bottom: `${ah}%` }}
                    />
                  )}
                </button>
              )
            })}
          </div>

          <div className="mt-2 flex items-center justify-between gap-4">
            <div className="flex flex-1 gap-[3px] text-[11px] text-[#C4D3D0]" aria-hidden="true">
              {daily.map((day, i) => {
                const isFeb = day.date.startsWith('2026-02')
                const dayLabel = isFeb ? '1 Feb' : `${Number(day.date.slice(8))}`
                const isSel = day.date === params.focus
                return (
                  <span
                    key={day.date}
                    className={`num min-w-0 flex-1 text-center ${
                      isSel ? 'font-medium text-white underline decoration-[#5EEAD4] decoration-2' : ''
                    } ${!isSel && i % 2 !== 0 && !isFeb ? 'max-sm:invisible' : ''}`}
                  >
                    {dayLabel}
                  </span>
                )
              })}
            </div>

            <a
              href="#analysis-controls"
              className="focus-ring-light hidden shrink-0 items-center gap-1.5 rounded px-2 py-0.5 text-[12px] text-[#C4D3D0] transition-colors hover:text-white md:inline-flex"
            >
              <ArrowDown size={13} aria-hidden="true" />
              <span>Scroll down</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
