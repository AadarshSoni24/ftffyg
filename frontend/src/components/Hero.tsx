// frontend/src/components/Hero.tsx
import { useState, type KeyboardEvent } from 'react'
import { ArrowDown } from 'lucide-react'
import type { DailySummary, DashboardParams, DashboardView } from '../types/dashboard.ts'
import Header from './Header.tsx'
import type { ThemeMode } from './ThemeToggle.tsx'
import { BlurText, CountUp, SpotlightCard } from './MotionPrimitives.tsx'
import { dayMs } from '../lib/analysis.ts'
import { full, hm, hours, longDate, mw, dayShort } from '../lib/format.ts'

const MAX = 22000

interface HeroProps {
  view: DashboardView
  params: DashboardParams
  onFocus: (date: string) => void
  modeLabel: string
  theme: ThemeMode
  onToggleTheme: (next: ThemeMode) => void
}

export default function Hero({ view, params, onFocus, modeLabel, theme, onToggleTheme }: HeroProps) {
  const { focus, daily = [] } = view
  const d = longDate(dayMs(params.focus))
  const pubs = focus?.publishTimesIso || focus?.publishTimes || []
  const asOf = focus?.asOfPublishTime || focus?.asOf || (pubs.length ? pubs[pubs.length - 1] : null)
  const [hoveredDay, setHoveredDay] = useState<DailySummary | null>(null)

  const handleDayKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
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
      className="relative flex min-h-dvh w-full flex-col overflow-hidden bg-[#0A0E12] text-[#FFFFFF]"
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
              'linear-gradient(100deg, rgba(10, 14, 18, 0.9) 0%, rgba(10, 14, 18, 0.7) 52%, rgba(10, 14, 18, 0.45) 100%)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(10, 14, 18, 0.56) 0%, transparent 25%, rgba(10, 14, 18, 0.74) 100%)',
          }}
        />
      </div>

      <div className="hero-content-reveal relative flex w-full flex-1 flex-col justify-between gap-6 px-4 py-5 sm:gap-8 sm:px-8 sm:py-7 lg:px-10 lg:py-8">
        <Header variant="hero" theme={theme} onToggleTheme={onToggleTheme} />

        <div className="grid grid-cols-[minmax(0,1fr)] gap-7 lg:grid-cols-[1.35fr_1fr] lg:items-end lg:gap-12">
          <div className="min-w-0">
            <p className="body-card text-[#C4D3D0]">
              Focus delivery day, 2 Jan to 1 Feb 2026 (UTC)
            </p>
            <h2 className="hero-title mt-2.5 text-[#FFFFFF]">
              <BlurText text={`${d.dow} ${d.day} ${d.month} ${d.year}`} baseDelay={240} stagger={50} />
            </h2>

            <div className="mt-6 flex flex-wrap items-end gap-x-8 gap-y-4 sm:mt-8 sm:gap-x-12 sm:gap-y-5">
              <div>
                <p className="body-card text-[#C4D3D0]">Average forecast</p>
                <p className="kpi-hero num mt-1 text-[#5EEAD4]">
                  <CountUp value={focus?.avgForecast} />
                  <span className="ml-1.5 text-[0.9375rem] font-normal text-[#C4D3D0]">MW</span>
                </p>
                <p className="mt-1 text-[0.8125rem] text-[#C4D3D0]">
                  {focus?.available ? `Mean of ${focus.available} half-hourly forecasts` : 'No eligible forecasts'}
                </p>
              </div>

              <div>
                <p className="body-card text-[#C4D3D0]">Actual average</p>
                <p className="kpi-value num mt-1 text-[#FBBF24]">
                  <CountUp value={focus?.avgActual} />
                  <span className="ml-1 text-[0.875rem] font-normal text-[#C4D3D0]">MW</span>
                </p>
                <p className="mt-1 text-[0.8125rem] text-[#C4D3D0]">
                  {focus?.avgActual != null ? 'Metered after delivery' : 'No metered values'}
                </p>
              </div>

              <div>
                <p className="body-card text-[#C4D3D0]">Peak half-hour forecast</p>
                <p className="kpi-value num mt-1 text-[#FFFFFF]">
                  <CountUp value={focus?.peak?.forecast} />
                  <span className="ml-1 text-[0.875rem] font-normal text-[#C4D3D0]">MW</span>
                </p>
                <p className="mt-1 text-[0.8125rem] text-[#C4D3D0]">
                  {focus?.peak ? `at ${hm(focus.peak.t || dayMs(focus.peak.startTime))} UTC` : 'Unavailable'}
                </p>
              </div>
            </div>

            <div className="mt-6 sm:mt-8">
              <a
                href="#analysis-controls"
                className="focus-ring-light btn-press btn-outside inline-flex items-center rounded-full bg-[#FFFFFF] px-5 py-2.5 text-[#11181C] shadow-md hover:bg-[#F3F5F7]"
              >
                Inspect full analysis
              </a>
            </div>
          </div>

          <SpotlightCard
            as="dl"
            spotlightColor="rgba(94, 234, 212, 0.14)"
            className="body-card min-w-0 rounded-xl border border-white/15 bg-[#0C1218]/75 p-5 text-[#FFFFFF] shadow-xl backdrop-blur-md sm:p-6"
          >
            <div className="grid gap-4 sm:gap-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <dt className="card-title text-white">Decision context</dt>
                <dd className="text-[0.8125rem] font-medium text-[#5EEAD4]">{modeLabel}</dd>
              </div>
              <div>
                <dt className="text-[#C4D3D0]">As of publish time</dt>
                <dd className="num mt-0.5 font-medium text-white">
                  {asOf ? full(asOf) : 'No eligible forecast'}
                </dd>
                {pubs.length > 1 && (
                  <dd className="mt-1 text-[0.8125rem] text-[#C4D3D0]">
                    Latest of {pubs.length} forecast runs used across this day
                  </dd>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <dt className="text-[#C4D3D0]">Effective horizon</dt>
                  <dd className="num mt-0.5 font-medium text-white">
                    {focus?.effectiveHorizonRange || (focus?.ages ? `${hours(focus.ages[0])} – ${hours(focus.ages[1])}` : '—')}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#C4D3D0]">Day MAE</dt>
                  <dd className="num mt-0.5 font-medium text-white">
                    {focus?.stats ? `${mw(focus.stats.mae)} MW` : '—'}
                  </dd>
                </div>
              </div>
            </div>
          </SpotlightCard>
        </div>

        {/* Bottom-anchored 31-Day Timeline Focus Selector (horizontally scrollable on narrow mobile) */}
        <div className="relative min-w-0">
          <div className="mb-2.5 flex flex-wrap items-baseline justify-between gap-3">
            <p className="body-card text-[#C4D3D0]">
              Daily average (2 Jan to 1 Feb 2026), select focus day
            </p>
            <p className="hidden items-center gap-4 text-[0.8125rem] text-[#E3EAE9] sm:flex">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2 rounded-xs bg-[#2DD4BF]" />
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
              className="pointer-events-none absolute -top-12 z-20 hidden -translate-x-1/2 rounded-lg border border-white/15 bg-[#0C1218]/95 px-3 py-1.5 text-[0.75rem] text-white shadow-xl backdrop-blur-md sm:block"
              style={{
                left: `${Math.max(10, Math.min(90, ((daily.findIndex((item) => item.date === hoveredDay.date) + 0.5) / daily.length) * 100))}%`,
              }}
              role="tooltip"
            >
              <div className="flex items-center gap-2.5 whitespace-nowrap">
                <span className="font-medium text-[#5EEAD4]">{dayShort(dayMs(hoveredDay.date))}</span>
                <span>Fc: {mw(hoveredDay.avgForecast)} MW</span>
                {hoveredDay.avgActual != null && (
                  <span className="text-[#FBBF24]">Act: {mw(hoveredDay.avgActual)} MW</span>
                )}
              </div>
            </div>
          )}

          <div className="overflow-x-auto pb-1 sm:overflow-x-visible sm:pb-0">
            <div className="min-w-[36rem] sm:min-w-0">
              <div
                className="flex h-[5.125rem] items-end gap-[0.1875rem] rounded-xl border border-white/15 bg-[#0C1218]/65 p-2 backdrop-blur-md"
                role="toolbar"
                aria-label="31-day timeline focus selector. Use left and right arrow keys to navigate days."
              >
                {daily.map((day, idx) => {
                  const fc = day.avgForecast
                  const act = day.avgActual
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
                      className={`focus-ring-light group/bar relative flex h-full min-w-0 flex-1 flex-col justify-end rounded transition-colors duration-150 ${
                        sel ? 'bg-white/20 ring-1 ring-[#5EEAD4]' : 'hover:bg-white/10'
                      }`}
                    >
                      <span
                        className={`mx-auto w-[76%] rounded-t-[0.1875rem] transition-colors duration-150 ${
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
                          className="pointer-events-none absolute left-[6%] right-[6%] h-[0.15625rem] rounded bg-[#FBBF24]"
                          style={{ bottom: `${ah}%` }}
                        />
                      )}
                    </button>
                  )
                })}
              </div>

              <div className="mt-2 flex items-center justify-between gap-4">
                <div className="flex flex-1 gap-[0.1875rem] text-[0.6875rem] text-[#C4D3D0]" aria-hidden="true">
                  {daily.map((day) => {
                    const isFeb = day.date.startsWith('2026-02')
                    const dayLabel = isFeb ? '1 Feb' : `${Number(day.date.slice(8))}`
                    const isSel = day.date === params.focus
                    return (
                      <span
                        key={day.date}
                        className={`num min-w-0 flex-1 text-center ${
                          isSel ? 'font-medium text-white underline decoration-[#5EEAD4] decoration-2' : ''
                        }`}
                      >
                        {dayLabel}
                      </span>
                    )
                  })}
                </div>

                <a
                  href="#analysis-controls"
                  className="focus-ring-light hidden shrink-0 items-center gap-1.5 rounded px-2 py-0.5 text-[0.75rem] text-[#C4D3D0] transition-colors hover:text-white md:inline-flex"
                >
                  <ArrowDown size={13} aria-hidden="true" />
                  <span>Scroll down</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
