// frontend/src/components/SupportCharts.tsx
import { useEffect, useState, type ReactNode } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { DashboardParams, DashboardView, HistogramBin, HorizonBin } from '../types/dashboard.ts'
import { SpotlightCard } from './MotionPrimitives.tsx'
import { mw, signedMw } from '../lib/format.ts'

const axis = { tick: { fill: 'var(--text-secondary)', fontSize: 12 }, tickLine: false }

function useCompactAxis(): boolean {
  const [compact, setCompact] = useState(typeof window !== 'undefined' ? window.innerWidth < 480 : false)
  useEffect(() => {
    const onResize = () => setCompact(window.innerWidth < 480)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])
  return compact
}

interface CardProps {
  title: string
  sub: string
  children: ReactNode
  foot?: string
}

function Card({ title, sub, children, foot }: CardProps) {
  return (
    <SpotlightCard as="section" className="body-card min-w-0 px-4 py-5 sm:px-8 sm:py-6 lg:px-10" aria-label={title}>
      <div className="flex h-full flex-col justify-between gap-4">
        <div>
          <h3 className="card-title text-[var(--text-primary)]">{title}</h3>
          <p className="body-card mt-1.5 text-[var(--text-secondary)]">{sub}</p>
          <div className="mt-5 h-[15.5rem] sm:h-[17rem]">{children}</div>
        </div>
        {foot && <p className="body-card pt-2 text-[var(--text-secondary)]">{foot}</p>}
      </div>
    </SpotlightCard>
  )
}

export function HorizonChart({ view, params }: { view: DashboardView; params: DashboardParams }) {
  const span = params.mode === 'dayahead' ? view.ageSpan : null
  const compact = useCompactAxis()
  const ticks = compact ? [0, 12, 24, 36, 48] : [0, 6, 12, 18, 24, 30, 36, 42, 48]

  return (
    <Card
      title="Error by forecast horizon"
      sub="MAE (MW) by effective forecast age (target time − publish time). Each published vintage scored independently."
      foot={
        span
          ? `Shaded teal band: effective ages used by the current day-ahead cutoff (${span[0].toFixed(1)}–${span[1].toFixed(1)} h).`
          : `Dashed line: requested ${params.horizon} h. Effective age can be older because forecasts publish every 3 h.`
      }
    >
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={view.horizon} margin={{ top: 8, right: 10, bottom: 0, left: 0 }}>
          <CartesianGrid stroke="var(--border-subtle)" vertical={false} />
          {span && <ReferenceArea x1={span[0]} x2={span[1]} fill="var(--accent-solid)" fillOpacity={0.12} />}
          {!span && <ReferenceLine x={params.horizon} stroke="var(--accent-solid)" strokeDasharray="3 3" strokeWidth={1.5} />}
          <XAxis
            dataKey="mid"
            type="number"
            domain={[0, 48]}
            ticks={ticks}
            {...axis}
            axisLine={{ stroke: 'var(--border-subtle)' }}
            tickFormatter={(v: number) => `${v} h`}
          />
          <YAxis {...axis} axisLine={false} width={compact ? 42 : 48} tickFormatter={(v: number) => mw(v)} />
          <Tooltip
            isAnimationActive={false}
            cursor={{ stroke: 'var(--text-primary)', strokeOpacity: 0.3 }}
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null
              const b = payload[0].payload as HorizonBin
              return (
                <div className="body-card rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 shadow-lg">
                  <p className="font-medium text-[var(--text-primary)]">{b.from}–{b.to} h ahead</p>
                  <p className="mt-1 text-[var(--accent-text)]">
                    MAE: {b.mae != null ? `${mw(b.mae)} MW` : 'No samples'}
                  </p>
                  <p className="mt-0.5 text-[0.8125rem] text-[var(--text-secondary)]">{mw(b.n)} forecast–actual pairs</p>
                </div>
              )
            }}
          />
          <Line
            dataKey="mae"
            type="linear"
            stroke="var(--accent-solid)"
            strokeWidth={2.25}
            dot={{ r: 3, fill: 'var(--accent-solid)', strokeWidth: 0 }}
            activeDot={{ r: 5, fill: 'var(--accent-solid)', stroke: 'var(--bg-surface)', strokeWidth: 2 }}
            connectNulls={false}
            isAnimationActive={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </Card>
  )
}

export function ErrorHistogram({ view }: { view: DashboardView }) {
  const { bins = [], limit = 5000 } = view.histogram || {}
  const mean = view.stats?.bias ?? null
  const compact = useCompactAxis()
  const ticks = compact ? [-limit, 0, limit] : [-limit, -2500, 0, 2500, limit]

  return (
    <Card
      title="Forecast error distribution"
      sub="Matched half-hours by signed error, forecast − actual (MW)."
      foot={`500 MW bins. Outer bars include errors beyond ±${mw(limit)} MW. Dashed line: mean error ${signedMw(mean)} MW.`}
    >
      <div className="flex h-full flex-col">
        <div className="flex flex-wrap items-center justify-between gap-2 pl-1 pr-2 text-[0.8125rem] sm:pl-10">
          <span className="flex items-center gap-1.5 text-[var(--status-under)]">
            <span className="size-2 rounded-full bg-[var(--status-under)]" />
            <span>Forecast too low (under)</span>
          </span>
          <span className="flex items-center gap-1.5 text-[var(--status-over)]">
            <span>Forecast too high (over)</span>
            <span className="size-2 rounded-full bg-[var(--status-over)]" />
          </span>
        </div>
        <div className="mt-2 min-h-0 flex-1">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={bins} margin={{ top: 10, right: 8, bottom: 0, left: 0 }} barCategoryGap={1}>
              <CartesianGrid stroke="var(--border-subtle)" vertical={false} />
              <XAxis
                dataKey="mid"
                type="number"
                domain={[-limit, limit]}
                ticks={ticks}
                {...axis}
                axisLine={{ stroke: 'var(--border-subtle)' }}
                tickFormatter={(v: number) => signedMw(v)}
              />
              <YAxis {...axis} axisLine={false} width={38} allowDecimals={false} />
              <Tooltip
                isAnimationActive={false}
                cursor={{ fill: 'var(--text-primary)', fillOpacity: 0.05 }}
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null
                  const b = payload[0].payload as HistogramBin
                  const rangeLabel =
                    b.x0 <= -limit
                      ? `≤ −${mw(limit)} MW`
                      : b.x1 >= limit
                      ? `≥ +${mw(limit)} MW`
                      : `${signedMw(b.x0)} to ${signedMw(b.x1)} MW`
                  const isLow = b.mid < 0
                  return (
                    <div className="body-card rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 shadow-lg">
                      <p className="font-medium text-[var(--text-primary)]">{rangeLabel}</p>
                      <p className={`mt-1 ${isLow ? 'text-[var(--status-under)]' : 'text-[var(--status-over)]'}`}>
                        {b.count} half-hours, forecast {isLow ? 'under (too low)' : 'over (too high)'}
                      </p>
                    </div>
                  )
                }}
              />
              <Bar dataKey="count" isAnimationActive={false} radius={[3, 3, 0, 0]}>
                {bins.map((b) => (
                  <Cell
                    key={b.mid}
                    fill={b.mid < 0 ? 'var(--bar-under)' : 'var(--bar-over)'}
                    className="transition-opacity hover:opacity-85"
                  />
                ))}
              </Bar>
              <ReferenceLine x={0} stroke="var(--text-primary)" strokeOpacity={0.7} strokeWidth={1.5} />
              {mean != null && (
                <ReferenceLine
                  x={mean}
                  stroke="var(--text-primary)"
                  strokeDasharray="4 3"
                  strokeWidth={1.5}
                  label={{ value: 'Mean', fill: 'var(--text-primary)', fontSize: 12, position: 'top' }}
                />
              )}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </Card>
  )
}
