// frontend/src/components/Metrics.tsx
import type { ReactNode } from 'react'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import type { DashboardParams, DashboardView } from '../types/dashboard.ts'
import { CountUp, SpotlightCard } from './MotionPrimitives.tsx'
import { mw, isoShort } from '../lib/format.ts'

interface KpiProps {
  name: string
  numericValue: number | null | undefined
  prefix?: string
  helper: string
  accent?: string
  indicator?: ReactNode
}

function Kpi({ name, numericValue, prefix = '', helper, accent, indicator }: KpiProps) {
  return (
    <div className="flex flex-col justify-between gap-3 border-[var(--border-subtle)] px-5 py-6 sm:px-8 lg:px-7 max-sm:[&:not(:first-child)]:border-t sm:max-lg:[&:nth-child(2n)]:border-l sm:max-lg:[&:nth-child(n+3)]:border-t lg:[&:not(:first-child)]:border-l">
      <div>
        <div className="flex items-center justify-between gap-2">
          <p className="body-card font-medium text-[var(--text-secondary)]">{name}</p>
          {indicator}
        </div>
        <p className={`kpi-value num mt-2 ${accent || 'text-[var(--text-primary)]'}`}>
          {prefix}
          <CountUp value={numericValue} formatter={mw} />
          <span className="ml-1 text-[14px] font-normal text-[var(--text-secondary)]">MW</span>
        </p>
      </div>
      <p className="body-card text-[var(--text-secondary)]">{helper}</p>
    </div>
  )
}

interface MetricsProps {
  view: DashboardView
  params: DashboardParams
  scopeLabel: string
}

export default function Metrics({ view, params, scopeLabel }: MetricsProps) {
  const s = view.stats
  const c = view.coverage || { matched: 0, total: 0 }
  if (!s || s.bias == null) return null

  const isUnderforecast = s.bias < 0
  const biasSign = s.bias > 0 ? '+' : isUnderforecast ? '−' : ''
  const biasLabel = isUnderforecast ? 'too low' : 'too high'

  const biasIndicator = isUnderforecast ? (
    <span className="inline-flex items-center gap-1 text-[13px] font-medium text-[var(--status-under)]">
      <ArrowDownRight size={14} aria-hidden="true" />
      <span>Under</span>
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 text-[13px] font-medium text-[var(--status-over)]">
      <ArrowUpRight size={14} aria-hidden="true" />
      <span>Over</span>
    </span>
  )

  return (
    <section aria-label="Forecast error metrics" className="grid w-full gap-5">
      <div className="flex flex-wrap items-baseline justify-between gap-3 px-5 sm:px-8 lg:px-10">
        <h3 className="section-title text-[var(--text-primary)]">Historical forecast accuracy</h3>
        <p className="body-outside num text-[var(--text-secondary)]">
          {scopeLabel} {isoShort(params.from)}
          {params.from !== params.to && `–${isoShort(params.to)}`}, {mw(c.matched)} of {mw(c.total)} half-hours matched (
          {c.total ? ((c.matched / c.total) * 100).toFixed(1) : 0}%)
        </p>
      </div>

      {/* Edge-to-edge KPI + Summary split band */}
      <div className="grid w-full grid-cols-[minmax(0,1fr)] border-y border-[var(--border-subtle)] bg-[var(--bg-surface)] lg:grid-cols-[minmax(0,1fr)_380px] lg:divide-x lg:divide-[var(--border-subtle)] max-lg:divide-y max-lg:divide-[var(--border-subtle)]">
        <SpotlightCard>
          <div className="grid h-full sm:grid-cols-2 lg:grid-cols-4">
            <Kpi
              name="MAE"
              numericValue={s.mae}
              helper="Mean absolute forecast error across evaluated periods"
            />
            <Kpi
              name="RMSE"
              numericValue={s.rmse}
              helper="Root mean squared error, penalizing large discrepancies"
            />
            <Kpi
              name="Bias"
              numericValue={Math.abs(s.bias)}
              prefix={biasSign}
              helper={`${mw(Math.abs(s.bias))} MW ${biasLabel} on average`}
              accent={isUnderforecast ? 'text-[var(--status-under)]' : 'text-[var(--status-over)]'}
              indicator={biasIndicator}
            />
            <Kpi
              name="P90 error"
              numericValue={s.p90}
              helper="90% of matched half-hours stayed below this error"
            />
          </div>
        </SpotlightCard>

        {/* Summary Card (no internal divider lines, spacing groups prose) */}
        <SpotlightCard
          as="aside"
          className="bg-[var(--bg-subtle)] px-5 py-6 sm:px-8 lg:px-7"
        >
          <div className="flex h-full flex-col justify-between gap-5">
            <div>
              <h4 className="card-title text-[var(--text-primary)]">Evaluation summary</h4>
              <p className="body-card mt-3 text-[var(--text-primary)]">
                {view.insight ||
                  (isUnderforecast
                    ? 'Day-ahead forecasts sat below metered wind generation across the evaluated period.'
                    : 'Day-ahead forecasts sat above metered wind generation across the evaluated period.')}
              </p>
            </div>
            <p className="text-[13px] leading-relaxed text-[var(--text-secondary)]">
              Descriptive evaluation of Elexon BMRS data only. No root causes asserted.
            </p>
          </div>
        </SpotlightCard>
      </div>
    </section>
  )
}
