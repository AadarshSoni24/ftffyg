// frontend/src/components/MainChart.tsx
import { useEffect, useState } from 'react'
import {
  Area,
  ComposedChart,
  CartesianGrid,
  Line,
  ReferenceArea,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { EyeOff, Table as TableIcon } from 'lucide-react'
import type { AlignedRow, DashboardParams, DashboardView } from '../types/dashboard.ts'
import { SpotlightCard } from './MotionPrimitives.tsx'
import { DAY, dayMs } from '../lib/analysis.ts'
import { dayShort, full, hm, hours, mw, signedMw } from '../lib/format.ts'

function useWidth(): number {
  const [w, setW] = useState(typeof window !== 'undefined' ? window.innerWidth : 1440)
  useEffect(() => {
    const f = () => setW(window.innerWidth)
    window.addEventListener('resize', f)
    return () => window.removeEventListener('resize', f)
  }, [])
  return w
}

function ticksFor(start: number, end: number, width: number): number[] {
  const days = (end - start) / DAY
  const out: number[] = []
  if (days <= 1) {
    const step = width < 640 ? 6 : 3
    for (let t = start; t <= end; t += step * 3600e3) out.push(t)
  } else {
    const maxTicks = width < 640 ? 4 : width < 1024 ? 7 : 11
    const step = Math.max(1, Math.ceil(days / maxTicks))
    for (let t = start; t < end; t += step * DAY) out.push(t)
  }
  return out
}

interface HoverPayloadItem {
  payload: AlignedRow
}

function HoverCard({ active, payload }: { active?: boolean; payload?: HoverPayloadItem[] }) {
  if (!active || !payload?.length) return null
  const r = payload[0].payload
  const isNegative = r.error != null && r.error < 0

  return (
    <div className="body-card w-[min(84vw,17rem)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-xl">
      <p className="num font-medium text-[var(--text-primary)]">{full(r.t)}</p>
      <dl className="num mt-3 grid grid-cols-[1fr_auto] gap-x-4 gap-y-2">
        <dt className="flex items-center gap-2 text-[var(--text-secondary)]">
          <span className="size-2 rounded-full bg-[var(--accent-solid)]" />
          <span>Forecast</span>
        </dt>
        <dd className="text-right font-medium text-[var(--text-primary)]">
          {r.forecast != null ? `${mw(r.forecast)} MW` : 'Unavailable'}
        </dd>

        <dt className="flex items-center gap-2 text-[var(--text-secondary)]">
          <span className="size-2 rounded-full bg-[var(--amber-text)]" />
          <span>Actual</span>
        </dt>
        <dd className="text-right font-medium text-[var(--text-primary)]">
          {r.actual != null ? `${mw(r.actual)} MW` : 'Missing'}
        </dd>

        <dt className="pt-1 text-[var(--text-secondary)]">Error (F − A)</dt>
        <dd
          className={`pt-1 text-right font-medium ${
            r.error == null
              ? 'text-[var(--text-secondary)]'
              : isNegative
              ? 'text-[var(--status-under)]'
              : 'text-[var(--status-over)]'
          }`}
        >
          {r.error != null
            ? `${signedMw(r.error)} MW, ${isNegative ? 'too low' : 'too high'}`
            : 'Not matched'}
        </dd>
      </dl>
      <div className="num mt-3 text-[0.8125rem] text-[var(--text-secondary)]">
        <p>Published {r.publish ? full(r.publish) : '—'}</p>
        <p className="mt-0.5">Effective age: {hours(r.age)} ahead</p>
      </div>
    </div>
  )
}

interface MainChartProps {
  view: DashboardView
  params: DashboardParams
  chip: string
  onFocus: (date: string) => void
}

export default function MainChart({ view, params, chip, onFocus }: MainChartProps) {
  const width = useWidth()
  const [showForecast, setShowForecast] = useState(true)
  const [showActual, setShowActual] = useState(true)
  const [showTable, setShowTable] = useState(false)

  const start = dayMs(params.from)
  const end = dayMs(params.to) + DAY
  const ticks = ticksFor(start, end, width)
  const single = end - start <= DAY
  const fStart = dayMs(params.focus)
  const c = view.coverage
  const gaps = [
    c.noActual ? `${c.noActual} without metered actual` : '',
    c.noForecast ? `${c.noForecast} without an eligible forecast` : '',
  ]
    .filter(Boolean)
    .join(', ')

  const maxDataVal = Math.max(
    ...view.rows.map((r) => Math.max(r.forecast ?? 0, r.actual ?? 0)),
    20000
  )
  const yMax = Math.ceil(maxDataVal / 2000) * 2000
  const yTicks: number[] = []
  for (let v = 0; v <= yMax; v += 5000) yTicks.push(v)
  if (yTicks[yTicks.length - 1] !== yMax) yTicks.push(yMax)

  return (
    <section aria-label="Forecast versus actual wind generation chart" className="grid w-full gap-5">
      <div className="flex flex-wrap items-baseline justify-between gap-4 px-4 sm:px-8 lg:px-10">
        <div>
          <h3 className="section-title text-[var(--text-primary)]">Forecast vs actual wind generation</h3>
          <p className="body-outside mt-1 text-[var(--text-secondary)]">
            Half-hourly MW by UTC target time.
            {!single && ' Click any point on the chart to move the focus day.'}
          </p>
        </div>
        <p className="body-outside text-[var(--accent-text)]">{chip}</p>
      </div>

      {/* Edge-to-edge chart panel */}
      <SpotlightCard className="body-card w-full border-y border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-5 sm:px-8 sm:py-6 lg:px-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-1">
            <button
              type="button"
              onClick={() => setShowForecast((v) => !v)}
              aria-pressed={showForecast}
              className={`focus-ring btn-press btn-card flex items-center gap-1.5 rounded-md px-2.5 py-1 transition-colors ${
                showForecast
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                  : 'text-[var(--text-secondary)] opacity-60 hover:text-[var(--text-primary)]'
              }`}
            >
              <svg width="18" height="6" aria-hidden="true">
                <line x1="0" y1="3" x2="18" y2="3" stroke="var(--accent-solid)" strokeWidth="2.5" />
              </svg>
              <span>Forecast</span>
              {!showForecast && <EyeOff size={12} className="text-[var(--text-secondary)]" aria-hidden="true" />}
            </button>

            <button
              type="button"
              onClick={() => setShowActual((v) => !v)}
              aria-pressed={showActual}
              className={`focus-ring btn-press btn-card flex items-center gap-1.5 rounded-md px-2.5 py-1 transition-colors ${
                showActual
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                  : 'text-[var(--text-secondary)] opacity-60 hover:text-[var(--text-primary)]'
              }`}
            >
              <svg width="18" height="6" aria-hidden="true">
                <line x1="0" y1="3" x2="18" y2="3" stroke="var(--amber-text)" strokeWidth="2" strokeDasharray="4 2" />
              </svg>
              <span>Actual</span>
              {!showActual && <EyeOff size={12} className="text-[var(--text-secondary)]" aria-hidden="true" />}
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowTable((v) => !v)}
            aria-expanded={showTable}
            aria-controls="chart-data-table"
            className="focus-ring btn-press btn-card inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-[var(--text-primary)] hover:border-[var(--border-strong)]"
          >
            <TableIcon size={14} className="text-[var(--accent-solid)]" aria-hidden="true" />
            <span>{showTable ? 'Hide table' : 'Table data'}</span>
          </button>
        </div>

        <div className="mt-6 h-[18rem] cursor-crosshair sm:h-[23rem] lg:h-[26.25rem]">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={view.rows}
              margin={{ top: 12, right: 8, bottom: 0, left: 0 }}
              onClick={(e) => {
                const idx = Number(e?.activeTooltipIndex)
                const t = Number.isFinite(idx) ? view.rows[idx]?.t : undefined
                if (t != null) {
                  onFocus(new Date(Math.floor(t / DAY) * DAY).toISOString().slice(0, 10))
                }
              }}
            >
              <defs>
                <linearGradient id="fc-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--accent-solid)" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="var(--accent-solid)" stopOpacity="0.01" />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="var(--border-subtle)" vertical={false} />

              {!single && (
                <ReferenceArea
                  x1={fStart}
                  x2={fStart + DAY}
                  fill="var(--accent-solid)"
                  fillOpacity={0.07}
                  stroke="var(--accent-solid)"
                  strokeWidth={1}
                  strokeDasharray="3 3"
                  ifOverflow="hidden"
                />
              )}

              <XAxis
                dataKey="t"
                type="number"
                scale="time"
                domain={[start, end]}
                ticks={ticks}
                tickFormatter={(t: number) => (single ? hm(t) : dayShort(t))}
                tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
                tickLine={false}
                axisLine={{ stroke: 'var(--border-subtle)' }}
                tickMargin={10}
              />
              <YAxis
                domain={[0, yMax]}
                ticks={yTicks}
                tickFormatter={(v: number) => mw(v)}
                tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
                tickLine={false}
                axisLine={false}
                width={width < 480 ? 46 : 56}
                allowDataOverflow
              />
              <Tooltip
                content={<HoverCard />}
                cursor={{ stroke: 'var(--text-primary)', strokeOpacity: 0.35, strokeWidth: 1.25, strokeDasharray: '4 3' }}
                isAnimationActive={false}
                wrapperStyle={{ outline: 'none' }}
              />

              {showForecast && (
                <Area
                  dataKey="forecast"
                  type="monotoneX"
                  stroke="none"
                  fill="url(#fc-fill)"
                  connectNulls={false}
                  isAnimationActive={false}
                  activeDot={false}
                  tooltipType="none"
                />
              )}
              {showForecast && (
                <Line
                  dataKey="forecast"
                  type="monotoneX"
                  stroke="var(--accent-solid)"
                  strokeWidth={2.25}
                  dot={false}
                  connectNulls={false}
                  isAnimationActive={false}
                  activeDot={{ r: 4.5, fill: 'var(--accent-solid)', stroke: 'var(--bg-surface)', strokeWidth: 2 }}
                />
              )}
              {showActual && (
                <Line
                  dataKey="actual"
                  type="monotoneX"
                  stroke="var(--amber-text)"
                  strokeWidth={2}
                  strokeDasharray="4 3"
                  dot={false}
                  connectNulls={false}
                  isAnimationActive={false}
                  activeDot={{ r: 4.5, fill: 'var(--amber-text)', stroke: 'var(--bg-surface)', strokeWidth: 2 }}
                />
              )}
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        <p className="body-card mt-4 text-[var(--text-secondary)]">
          All {mw(view.rows.length)} half-hours drawn.
          {gaps ? ` Line breaks indicate missing values (${gaps}); ` : ' Uninterpolated settlement data; '}never zeroed out.
        </p>

        {/* Swiss hairline data table (overflow-auto handles both X & Y on narrow screens) */}
        {showTable && (
          <div id="chart-data-table" className="mt-6 pt-2">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
              <h4 className="card-title text-[var(--text-primary)]">
                Settlement periods ({view.rows.length} half-hours)
              </h4>
              <span className="text-[0.8125rem] text-[var(--text-secondary)]">Megawatts (MW)</span>
            </div>
            <div className="max-h-[20rem] overflow-auto overscroll-contain border-y border-[var(--border-subtle)]">
              <table className="w-full min-w-[38rem] border-collapse bg-[var(--bg-surface)] text-left text-[0.8125rem]">
                <thead className="sticky top-0 border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] font-medium text-[var(--text-primary)]">
                  <tr>
                    <th className="px-3.5 py-2.5">Target Time (UTC)</th>
                    <th className="px-3.5 py-2.5 text-right">Forecast</th>
                    <th className="px-3.5 py-2.5 text-right">Actual</th>
                    <th className="px-3.5 py-2.5 text-right">Signed Error</th>
                    <th className="px-3.5 py-2.5">Published</th>
                    <th className="px-3.5 py-2.5 text-right">Horizon</th>
                  </tr>
                </thead>
                <tbody className="num divide-y divide-[var(--border-subtle)]">
                  {view.rows.map((row) => (
                    <tr key={row.t} className="hover:bg-[var(--bg-subtle)]">
                      <td className="whitespace-nowrap px-3.5 py-2 text-[var(--text-primary)]">{full(row.t)}</td>
                      <td className="px-3.5 py-2 text-right text-[var(--accent-text)]">
                        {row.forecast != null ? mw(row.forecast) : '—'}
                      </td>
                      <td className="px-3.5 py-2 text-right text-[var(--amber-text)]">
                        {row.actual != null ? mw(row.actual) : '—'}
                      </td>
                      <td
                        className={`px-3.5 py-2 text-right font-medium ${
                          row.error == null
                            ? 'text-[var(--text-secondary)]'
                            : row.error < 0
                            ? 'text-[var(--status-under)]'
                            : 'text-[var(--status-over)]'
                        }`}
                      >
                        {signedMw(row.error)}
                      </td>
                      <td className="px-3.5 py-2 text-[var(--text-secondary)]">
                        {row.publish ? hm(row.publish) : '—'}
                      </td>
                      <td className="px-3.5 py-2 text-right text-[var(--text-secondary)]">
                        {hours(row.age)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </SpotlightCard>
    </section>
  )
}
