// frontend/src/components/Metrics.jsx
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { mw, isoShort } from '../lib/format.js'

function Kpi({ name, value, helper, accent, indicator }) {
  return (
    <div className="flex flex-col justify-between gap-2.5 border-[#E4DFD2] p-5 max-sm:[&:not(:first-child)]:border-t sm:max-lg:[&:nth-child(2n)]:border-l sm:max-lg:[&:nth-child(n+3)]:border-t lg:[&:not(:first-child)]:border-l">
      <div>
        <div className="flex items-center justify-between gap-2">
          <p className="text-[13px] font-medium uppercase tracking-[0.04em] text-[#5C6A68]">{name}</p>
          {indicator}
        </div>
        <p className={`kpi-value num mt-2 ${accent || 'text-[#15262B]'}`}>
          {value}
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
    <section aria-label="Forecast error metrics" className="grid gap-5">
      {/* Section Header outside cards: Rule 2 (section title 22px > card title 17px), Rule 5 (15px outside vs 14px inside) */}
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h3 className="section-title text-[#15262B]">Historical forecast accuracy</h3>
        <p className="body-outside num text-[#5C6A68]">
          {scopeLabel} {isoShort(params.from)}
          {params.from !== params.to && `–${isoShort(params.to)}`} · {mw(c.matched)} of {mw(c.total)} half-hours matched (
          {c.total ? ((c.matched / c.total) * 100).toFixed(1) : 0}%)
        </p>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="surface-card overflow-hidden">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4">
            <Kpi
              name="MAE"
              value={mw(s.mae)}
              helper="Mean absolute forecast error across evaluated periods"
            />
            <Kpi
              name="RMSE"
              value={mw(s.rmse)}
              helper="Root mean squared error, penalizing large discrepancies"
            />
            <Kpi
              name="Bias"
              value={biasSign + mw(Math.abs(s.bias))}
              helper={`${mw(Math.abs(s.bias))} MW ${biasLabel} on average`}
              accent={isUnderforecast ? 'text-[#2D6A4F]' : 'text-[#A4505B]'}
              indicator={biasIndicator}
            />
            <Kpi
              name="P90 error"
              value={mw(s.p90)}
              helper="90% of matched half-hours stayed below this error"
            />
          </div>
        </div>

        {/* Summary Card: card title 17px, card body 14px (no duplicate text or badges) */}
        <aside className="surface-card flex flex-col justify-between gap-4 bg-[#EAE6DA] p-6">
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
        </aside>
      </div>
    </section>
  )
}
