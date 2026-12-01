// frontend/src/components/Metrics.jsx
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { CountUp, SpotlightCard } from './MotionPrimitives.jsx'
import { mw, isoShort } from '../lib/format.js'

function Kpi({ name, numericValue, prefix = '', formatter = mw, helper, accent, indicator }) {
  return (
    <div className="flex flex-col justify-between gap-2.5 border-[#D6D0C2] px-5 py-6 sm:px-8 lg:px-7 max-sm:[&:not(:first-child)]:border-t sm:max-lg:[&:nth-child(2n)]:border-l sm:max-lg:[&:nth-child(n+3)]:border-t lg:[&:not(:first-child)]:border-l">
      <div>
        <div className="flex items-center justify-between gap-2">
          <p className="text-[13px] font-medium uppercase tracking-[0.04em] text-[#5C6A68]">{name}</p>
          {indicator}
        </div>
        <p className={`kpi-value num mt-2 ${accent || 'text-[#15262B]'}`}>
          {prefix}
          <CountUp value={numericValue} formatter={formatter} />
          <span className="ml-1 text-[14px] font-normal text-[#5C6A68]">MW</span>
        </p>
      </div>
      <p className="body-card text-[#5C6A68]">{helper}</p>
    </div>
  )
}

export default function Metrics({ view, params, scopeLabel }) {
  const s = view.stats
  const c = view.coverage || { matched: 0, total: 0 }
  if (!s) return null

  const isUnderforecast = s.bias < 0
  const biasSign = s.bias > 0 ? '+' : isUnderforecast ? '−' : ''
  const biasLabel = isUnderforecast ? 'too low' : 'too high'

  const biasIndicator = isUnderforecast ? (
    <span className="inline-flex items-center gap-1 text-[13px] font-medium text-[#2D6A4F]">
      <ArrowDownRight size={14} aria-hidden="true" />
      <span>Under</span>
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 text-[13px] font-medium text-[#A4505B]">
      <ArrowUpRight size={14} aria-hidden="true" />
      <span>Over</span>
    </span>
  )

  return (
    <section aria-label="Forecast error metrics" className="grid w-full gap-5">
      {/* Section Header */}
      <div className="flex flex-wrap items-baseline justify-between gap-3 px-5 sm:px-8 lg:px-10">
        <h3 className="section-title text-[#15262B]">Historical forecast accuracy</h3>
        <p className="body-outside num text-[#5C6A68]">
          {scopeLabel} {isoShort(params.from)}
          {params.from !== params.to && `–${isoShort(params.to)}`} · {mw(c.matched)} of {mw(c.total)} half-hours matched (
          {c.total ? ((c.matched / c.total) * 100).toFixed(1) : 0}%)
        </p>
      </div>

      {/* Edge-to-edge full-bleed architectural KPI + Summary split band */}
      <div className="grid w-full grid-cols-[minmax(0,1fr)] border-y border-[#D6D0C2] bg-[#FBFAF6] lg:grid-cols-[minmax(0,1fr)_380px] lg:divide-x lg:divide-[#D6D0C2] max-lg:divide-y max-lg:divide-[#D6D0C2]">
        <SpotlightCard spotlightColor="rgba(15, 118, 110, 0.07)">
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
              numericValue={s.bias != null ? Math.abs(s.bias) : null}
              prefix={biasSign}
              helper={`${mw(Math.abs(s.bias))} MW ${biasLabel} on average`}
              accent={isUnderforecast ? 'text-[#2D6A4F]' : 'text-[#A4505B]'}
              indicator={biasIndicator}
            />
            <Kpi
              name="P90 error"
              numericValue={s.p90}
              helper="90% of matched half-hours stayed below this error"
            />
          </div>
        </SpotlightCard>

        <SpotlightCard
          as="aside"
          spotlightColor="rgba(21, 38, 43, 0.07)"
          className="bg-[#EAE6DA] px-5 py-6 sm:px-8 lg:px-7"
        >
          <div className="flex h-full flex-col justify-between gap-4">
            <div>
              <h4 className="card-title text-[#15262B]">Evaluation summary</h4>
              <p className="body-card mt-2.5 text-[#384A48]">
                {view.insight ||
                  (isUnderforecast
                    ? 'Day-ahead forecasts sat below metered wind generation across the evaluated period.'
                    : 'Day-ahead forecasts sat above metered wind generation across the evaluated period.')}
              </p>
            </div>
            <p className="border-t border-[#D6D0C2] pt-3 text-[13px] leading-relaxed text-[#5C6A68]">
              Descriptive evaluation of Elexon BMRS data only. No root causes asserted.
            </p>
          </div>
        </SpotlightCard>
      </div>
    </section>
  )
}
