// frontend/src/components/MainChart.jsx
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
import { ArrowRight, EyeOff, Table as TableIcon } from 'lucide-react'
import { SpotlightCard } from './MotionPrimitives.jsx'
import { DAY, dayMs } from '../lib/analysis.js'
import { dayShort, full, hm, hours, mw, signedMw } from '../lib/format.js'

function useWidth() {
  const [w, setW] = useState(typeof window !== 'undefined' ? window.innerWidth : 1440)
  useEffect(() => {
    const f = () => setW(window.innerWidth)
    window.addEventListener('resize', f)
    return () => window.removeEventListener('resize', f)
  }, [])
  return w
}

function ticksFor(start, end, width) {
  const days = (end - start) / DAY
  const out = []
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

function HoverCard({ active, payload }) {
  if (!active || !payload?.length) return null
  const r = payload[0].payload
  const isNegative = r.error != null && r.error < 0

  return (
    <div className="body-card w-[270px] surface-card border-[#D6D0C2] bg-[#FBFAF6] p-4 shadow-xl">
      <div className="flex items-center justify-between border-b border-[#E4DFD2] pb-2">
        <p className="num font-medium text-[#15262B]">{full(r.t)}</p>
      </div>
      <dl className="num mt-3 grid grid-cols-[1fr_auto] gap-x-4 gap-y-2">
        <dt className="flex items-center gap-2 text-[#5C6A68]">
          <span className="size-2 rounded-full bg-[#0F766E]" />
          <span>Forecast</span>
        </dt>
        <dd className="text-right font-medium text-[#15262B]">
          {r.forecast != null ? `${mw(r.forecast)} MW` : 'Unavailable'}
        </dd>

        <dt className="flex items-center gap-2 text-[#5C6A68]">
          <span className="size-2 rounded-full bg-[#B86B12]" />
          <span>Actual</span>
        </dt>
        <dd className="text-right font-medium text-[#15262B]">
          {r.actual != null ? `${mw(r.actual)} MW` : 'Missing'}
        </dd>

        <dt className="border-t border-[#E4DFD2] pt-1.5 text-[#5C6A68]">Error (F − A)</dt>
        <dd
          className={`border-t border-[#E4DFD2] pt-1.5 text-right font-medium ${
            r.error == null ? 'text-[#5C6A68]' : isNegative ? 'text-[#2D6A4F]' : 'text-[#A4505B]'
          }`}
        >
          {r.error != null
            ? `${signedMw(r.error)} MW · ${isNegative ? 'too low' : 'too high'}`
            : 'Not matched'}
        </dd>
      </dl>
      <div className="num mt-3 border-t border-[#E4DFD2] pt-2 text-[13px] text-[#5C6A68]">
        <p>Published {r.publish ? full(r.publish) : '—'}</p>
        <p className="mt-0.5">Effective age: {hours(r.age)} ahead</p>
      </div>
    </div>
  )
}

export default function MainChart({ view, params, chip, onFocus }) {
  const width = useWidth()
  const [showForecast, setShowForecast] = useState(true)
  const [showActual, setShowActual] = useState(true)
  const [showTable, setShowTable] = useState(false)

  const start = dayMs(params.from)
  const end = dayMs(params.to) + DAY
  const ticks = ticksFor(start, end, width)
  const single = end - start <= DAY
  const fStart = dayMs(params.focus)
  const c = view.coverage || {}
  const gaps = [
    c.noActual && `${c.noActual} without metered actual`,
    c.noForecast && `${c.noForecast} without an eligible forecast`,
  ]
    .filter(Boolean)
    .join(', ')

  const maxDataVal = Math.max(
    ...view.rows.map((r) => Math.max(r.forecast ?? 0, r.actual ?? 0)),
    20000
  )
  const yMax = Math.ceil(maxDataVal / 2000) * 2000
  const yTicks = []
  for (let v = 0; v <= yMax; v += 5000) yTicks.push(v)
  if (yTicks[yTicks.length - 1] !== yMax) yTicks.push(yMax)

  return (
    <section aria-label="Forecast versus actual wind generation chart" className="grid w-full gap-5">
      {/* Section Header */}
      <div className="flex flex-wrap items-baseline justify-between gap-4 px-5 sm:px-8 lg:px-10">
        <div>
          <h3 className="section-title text-[#15262B]">Forecast vs actual wind generation</h3>
          <p className="body-outside mt-1 text-[#5C6A68]">
            Half-hourly MW by UTC target time.
            {!single && ' Click any point on the chart to move the focus day.'}
          </p>
        </div>
        <p className="body-outside text-[#0F5F58]">{chip}</p>
      </div>

      {/* Edge-to-edge chart panel */}
      <SpotlightCard
        spotlightColor="rgba(15, 118, 110, 0.05)"
        className="body-card w-full border-y border-[#D6D0C2] bg-[#FBFAF6] px-5 py-6 sm:px-8 lg:px-10"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Interactive Legend: Rule 6 (13px button text inside 14px card) */}
          <div className="flex items-center gap-1.5 rounded-lg border border-[#D6D0C2] bg-[#EAE6DA] p-1">
            <button
              type="button"
              onClick={() => setShowForecast((v) => !v)}
              aria-pressed={showForecast}
              className={`focus-ring btn-press btn-card flex items-center gap-1.5 rounded-md px-2.5 py-1 transition-colors ${
                showForecast
                  ? 'bg-white text-[#15262B] shadow-xs'
                  : 'text-[#5C6A68] opacity-60 hover:text-[#15262B]'
              }`}
            >
              <svg width="18" height="6" aria-hidden="true">
                <line x1="0" y1="3" x2="18" y2="3" stroke="#0F766E" strokeWidth="2.5" />
              </svg>
              <span>Forecast</span>
              {!showForecast && <EyeOff size={12} className="text-[#5C6A68]" aria-hidden="true" />}
            </button>

            <button
              type="button"
              onClick={() => setShowActual((v) => !v)}
              aria-pressed={showActual}
              className={`focus-ring btn-press btn-card flex items-center gap-1.5 rounded-md px-2.5 py-1 transition-colors ${
                showActual
                  ? 'bg-white text-[#15262B] shadow-xs'
                  : 'text-[#5C6A68] opacity-60 hover:text-[#15262B]'
              }`}
            >
              <svg width="18" height="6" aria-hidden="true">
                <line x1="0" y1="3" x2="18" y2="3" stroke="#B86B12" strokeWidth="2" strokeDasharray="4 2" />
              </svg>
              <span>Actual</span>
              {!showActual && <EyeOff size={12} className="text-[#5C6A68]" aria-hidden="true" />}
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowTable((v) => !v)}
            aria-expanded={showTable}
            aria-controls="chart-data-table"
            className="focus-ring btn-press btn-arrow btn-card inline-flex items-center gap-1.5 rounded-lg border border-[#D6D0C2] bg-white px-3 py-1.5 text-[#15262B] shadow-xs hover:border-[#15262B]"
          >
            <TableIcon size={14} className="text-[#0F766E]" aria-hidden="true" />
            <span>{showTable ? 'Hide table' : 'Table data'}</span>
            <ArrowRight size={13} className="arrow-icon text-[#5C6A68]" aria-hidden="true" />
          </button>
        </div>

        {/* Chart visualization */}
        <div className="mt-6 h-[340px] cursor-crosshair sm:h-[420px]">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={view.rows}
              margin={{ top: 12, right: 10, bottom: 0, left: 0 }}
              onClick={(e) => {
                const t = view.rows[Number(e?.activeTooltipIndex)]?.t
                if (t != null) {
                  onFocus(new Date(Math.floor(t / DAY) * DAY).toISOString().slice(0, 10))
                }
              }}
            >
              <defs>
                <linearGradient id="fc-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#14B8A6" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#14B8A6" stopOpacity="0.01" />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#E4DFD2" vertical={false} />

              {!single && (
                <ReferenceArea
                  x1={fStart}
                  x2={fStart + DAY}
                  fill="#15262B"
                  fillOpacity={0.05}
                  stroke="#0F766E"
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
                tickFormatter={(t) => (single ? hm(t) : dayShort(t))}
                tick={{ fill: '#5C6A68', fontSize: 12 }}
                tickLine={false}
                axisLine={{ stroke: '#D6D0C2' }}
                tickMargin={10}
              />
              <YAxis
                domain={[0, yMax]}
                ticks={yTicks}
                tickFormatter={(v) => mw(v)}
                tick={{ fill: '#5C6A68', fontSize: 12 }}
                tickLine={false}
                axisLine={false}
                width={56}
                allowDataOverflow
              />
              <Tooltip
                content={<HoverCard />}
                cursor={{ stroke: '#15262B', strokeOpacity: 0.4, strokeWidth: 1.25, strokeDasharray: '4 3' }}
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
                  stroke="#0F766E"
                  strokeWidth={2.25}
                  dot={false}
                  connectNulls={false}
                  isAnimationActive={false}
                  activeDot={{ r: 4.5, fill: '#0F766E', stroke: '#FBFAF6', strokeWidth: 2 }}
                />
              )}
              {showActual && (
                <Line
                  dataKey="actual"
                  type="monotoneX"
                  stroke="#B86B12"
                  strokeWidth={2}
                  strokeDasharray="4 3"
                  dot={false}
                  connectNulls={false}
                  isAnimationActive={false}
                  activeDot={{ r: 4.5, fill: '#B86B12', stroke: '#FBFAF6', strokeWidth: 2 }}
                />
              )}
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        <p className="body-card mt-4 text-[#5C6A68]">
          All {mw(view.rows.length)} half-hours drawn.
          {gaps ? ` Line breaks indicate missing values (${gaps}); ` : ' Uninterpolated settlement data; '}never zeroed out.
        </p>

        {/* Accessible Data Table (Collapsible) */}
        {showTable && (
          <div id="chart-data-table" className="mt-5 border-t border-[#E4DFD2] pt-5">
            <div className="flex items-center justify-between pb-3">
              <h4 className="card-title text-[#15262B]">
                Settlement periods ({view.rows.length} half-hours)
              </h4>
              <span className="text-[13px] text-[#5C6A68]">Megawatts (MW)</span>
            </div>
            <div className="max-h-[320px] overflow-y-auto overscroll-contain rounded-lg border border-[#D6D0C2]">
              <table className="w-full border-collapse bg-white text-left text-[13px]">
                <thead className="sticky top-0 border-b border-[#D6D0C2] bg-[#EAE6DA] font-medium text-[#15262B]">
                  <tr>
                    <th className="px-3.5 py-2">Target Time (UTC)</th>
                    <th className="px-3.5 py-2 text-right">Forecast</th>
                    <th className="px-3.5 py-2 text-right">Actual</th>
                    <th className="px-3.5 py-2 text-right">Signed Error</th>
                    <th className="px-3.5 py-2">Published</th>
                    <th className="px-3.5 py-2 text-right">Horizon</th>
                  </tr>
                </thead>
                <tbody className="num divide-y divide-[#E4DFD2]">
                  {view.rows.map((row) => (
                    <tr key={row.t} className="hover:bg-[#F1EEE7]/50">
                      <td className="px-3.5 py-2 text-[#15262B]">{full(row.t)}</td>
                      <td className="px-3.5 py-2 text-right text-[#0F766E]">
                        {row.forecast != null ? mw(row.forecast) : '—'}
                      </td>
                      <td className="px-3.5 py-2 text-right text-[#B86B12]">
                        {row.actual != null ? mw(row.actual) : '—'}
                      </td>
                      <td
                        className={`px-3.5 py-2 text-right font-medium ${
                          row.error == null
                            ? 'text-[#5C6A68]'
                            : row.error < 0
                            ? 'text-[#2D6A4F]'
                            : 'text-[#A4505B]'
                        }`}
                      >
                        {signedMw(row.error)}
                      </td>
                      <td className="px-3.5 py-2 text-[#5C6A68]">
                        {row.publish ? hm(row.publish) : '—'}
                      </td>
                      <td className="px-3.5 py-2 text-right text-[#5C6A68]">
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
