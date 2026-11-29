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
import { Eye, EyeOff, Table as TableIcon } from 'lucide-react'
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
    <div className="w-[270px] surface-card p-4 text-[12px] shadow-xl border-[#D6D0C2] bg-[#FBFAF6]">
      <div className="flex items-center justify-between border-b border-[#E4DFD2] pb-2">
        <p className="num text-[13px] font-semibold text-[#15262B]">{full(r.t)}</p>
        <span className="font-mono text-[10px] text-[#5C6A68]">UTC</span>
      </div>
      <dl className="num mt-3 grid grid-cols-[1fr_auto] gap-x-4 gap-y-2">
        <dt className="flex items-center gap-2 text-[#5C6A68]">
          <span className="size-2 rounded-full bg-[#0F766E]" />
          <span>Forecast</span>
        </dt>
        <dd className="text-right font-semibold text-[#15262B]">
          {r.forecast != null ? `${mw(r.forecast)} MW` : 'Unavailable'}
        </dd>

        <dt className="flex items-center gap-2 text-[#5C6A68]">
          <span className="size-2 rounded-full bg-[#B86B12]" />
          <span>Actual</span>
        </dt>
        <dd className="text-right font-semibold text-[#15262B]">
          {r.actual != null ? `${mw(r.actual)} MW` : 'Missing'}
        </dd>

        <dt className="text-[#5C6A68] pt-1 border-t border-[#E4DFD2]">Error (F − A)</dt>
        <dd
          className={`text-right font-bold pt-1 border-t border-[#E4DFD2] ${
            r.error == null ? 'text-[#5C6A68]' : isNegative ? 'text-[#2D6A4F]' : 'text-[#A4505B]'
          }`}
        >
          {r.error != null
            ? `${signedMw(r.error)} MW · ${isNegative ? 'too low' : 'too high'}`
            : 'Not matched'}
        </dd>
      </dl>
      <div className="num mt-3 border-t border-[#E4DFD2] pt-2 text-[11px] text-[#5C6A68]">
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
    <section
      aria-label="Forecast versus actual wind generation chart"
      className="surface-card p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h3 className="display text-[24px] text-[#15262B] sm:text-[26px]">
              Forecast vs actual wind generation
            </h3>
          </div>
          <p className="mt-1 text-[13px] text-[#5C6A68]">
            Half-hourly MW by UTC target time.
            {!single && ' Shaded band marks the focus day; click any point on the chart to set focus day.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Interactive Legend: Toggle forecast / actual lines */}
          <div className="flex items-center gap-2 rounded-lg bg-[#EAE6DA] p-1 border border-[#D6D0C2]">
            <button
              type="button"
              onClick={() => setShowForecast((v) => !v)}
              aria-pressed={showForecast}
              className={`focus-ring btn-press flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[12px] font-medium transition-all ${
                showForecast
                  ? 'bg-white text-[#15262B] shadow-xs'
                  : 'text-[#5C6A68] hover:text-[#15262B] opacity-60'
              }`}
            >
              <svg width="18" height="6" aria-hidden="true">
                <line x1="0" y1="3" x2="18" y2="3" stroke="#0F766E" strokeWidth="2.5" />
              </svg>
              <span>Forecast</span>
              {!showForecast && <EyeOff size={12} className="text-[#5C6A68]" />}
            </button>

            <button
              type="button"
              onClick={() => setShowActual((v) => !v)}
              aria-pressed={showActual}
              className={`focus-ring btn-press flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[12px] font-medium transition-all ${
                showActual
                  ? 'bg-white text-[#15262B] shadow-xs'
                  : 'text-[#5C6A68] hover:text-[#15262B] opacity-60'
              }`}
            >
              <svg width="18" height="6" aria-hidden="true">
                <line x1="0" y1="3" x2="18" y2="3" stroke="#B86B12" strokeWidth="2" strokeDasharray="4 2" />
              </svg>
              <span>Actual</span>
              {!showActual && <EyeOff size={12} className="text-[#5C6A68]" />}
            </button>
          </div>

          <span className="rounded-full border border-[#0F766E]/20 bg-[#F1F8F6] px-3 py-1 font-mono text-[11px] font-medium text-[#0F766E]">
            {chip}
          </span>

          {/* Accessible Table View Toggle */}
          <button
            type="button"
            onClick={() => setShowTable((v) => !v)}
            aria-expanded={showTable}
            aria-controls="chart-data-table"
            className="focus-ring btn-press inline-flex items-center gap-1.5 rounded-lg border border-[#D6D0C2] bg-white px-2.5 py-1.5 text-[12px] font-medium text-[#5C6A68] shadow-xs hover:border-[#15262B] hover:text-[#15262B]"
          >
            <TableIcon size={14} className="text-[#0F766E]" aria-hidden="true" />
            <span>{showTable ? 'Hide Table' : 'Table Data'}</span>
          </button>
        </div>
      </div>

      {/* Chart visualization */}
      <div className="mt-6 h-[340px] sm:h-[420px] cursor-crosshair">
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

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-[12px] text-[#5C6A68]">
        <p>
          All {mw(view.rows.length)} half-hours drawn.
          {gaps ? ` Line breaks indicate missing values (${gaps}); ` : ' Uninterpolated settlement data; '}never zeroed out.
        </p>
        <span className="font-mono text-[11px] text-[#0F766E]">Click chart to move focus day</span>
      </div>

      {/* Accessible Data Table (Collapsible) */}
      {showTable && (
        <div id="chart-data-table" className="mt-5 border-t border-[#E4DFD2] pt-4">
          <div className="flex items-center justify-between pb-3">
            <h4 className="font-mono text-[12px] font-semibold uppercase tracking-[0.08em] text-[#15262B]">
              Tabular Dataset ({view.rows.length} Settlement Half-Hours)
            </h4>
            <span className="text-[12px] text-[#5C6A68]">All values in Megawatts (MW)</span>
          </div>
          <div className="max-h-[320px] overflow-y-auto overscroll-contain rounded-lg border border-[#D6D0C2]">
            <table className="w-full text-left text-[12px] border-collapse bg-white">
              <thead className="sticky top-0 bg-[#EAE6DA] text-[#15262B] font-semibold border-b border-[#D6D0C2]">
                <tr>
                  <th className="px-3.5 py-2">Target Time (UTC)</th>
                  <th className="px-3.5 py-2 text-right">Forecast (MW)</th>
                  <th className="px-3.5 py-2 text-right">Actual (MW)</th>
                  <th className="px-3.5 py-2 text-right">Signed Error (MW)</th>
                  <th className="px-3.5 py-2">Published</th>
                  <th className="px-3.5 py-2 text-right">Horizon</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4DFD2] font-mono">
                {view.rows.map((row) => (
                  <tr key={row.t} className="hover:bg-[#F1EEE7]/50">
                    <td className="px-3.5 py-1.5 text-[#15262B]">{full(row.t)}</td>
                    <td className="px-3.5 py-1.5 text-right font-medium text-[#0F766E]">
                      {row.forecast != null ? mw(row.forecast) : '—'}
                    </td>
                    <td className="px-3.5 py-1.5 text-right font-medium text-[#B86B12]">
                      {row.actual != null ? mw(row.actual) : '—'}
                    </td>
                    <td
                      className={`px-3.5 py-1.5 text-right font-semibold ${
                        row.error == null
                          ? 'text-[#5C6A68]'
                          : row.error < 0
                          ? 'text-[#2D6A4F]'
                          : 'text-[#A4505B]'
                      }`}
                    >
                      {signedMw(row.error)}
                    </td>
                    <td className="px-3.5 py-1.5 text-[#5C6A68] text-[11px]">
                      {row.publish ? hm(row.publish) : '—'}
                    </td>
                    <td className="px-3.5 py-1.5 text-right text-[#5C6A68]">
                      {hours(row.age)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  )
}
