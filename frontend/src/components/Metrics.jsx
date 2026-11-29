// frontend/src/components/Metrics.jsx
import { ArrowDownRight, ArrowUpRight, CheckCircle2, HelpCircle } from 'lucide-react'
import { mw, isoShort } from '../lib/format.js'

function Kpi({ name, value, helper, accent, badge, tooltip }) {
  return (
    <div className="flex flex-col justify-between gap-2 border-[#E4DFD2] p-5 max-sm:[&:not(:first-child)]:border-t sm:max-lg:[&:nth-child(2n)]:border-l sm:max-lg:[&:nth-child(n+3)]:border-t lg:[&:not(:first-child)]:border-l">
      <div>
        <div className="flex items-center justify-between gap-2">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#5C6A68]">{name}</p>
          {badge && (
            <span className={`inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[10px] font-semibold ${badge.color}`}>
              {badge.icon}
              {badge.label}
            </span>
          )}
        </div>
        <p className={`display num mt-2 text-[38px] font-light leading-none sm:text-[42px] ${accent || 'text-[#15262B]'}`}>
          {value}
          <span className="ml-1 text-[14px] font-normal text-[#5C6A68]">MW</span>
        </p>
      </div>
      <p className="text-[12px] leading-snug text-[#5C6A68]">{helper}</p>
    </div>
  )
}

export default function Metrics({ view, params, scopeLabel }) {
  const s = view.stats
  const c = view.coverage || { matched: 0, total: 0 }
  if (!s) return null

  const isOverforecast = s.bias > 0
  const isUnderforecast = s.bias < 0
  const biasSign = isOverforecast ? '+' : isUnderforecast ? '−' : ''
  const biasLabel = isUnderforecast ? 'under (too low)' : 'over (too high)'

  const biasBadge = isUnderforecast
    ? {
        label: 'Under-forecast',
        icon: <ArrowDownRight size={12} aria-hidden="true" />,
        color: 'bg-[#2D6A4F]/10 text-[#2D6A4F]',
      }
    : {
        label: 'Over-forecast',
        icon: <ArrowUpRight size={12} aria-hidden="true" />,
        color: 'bg-[#A4505B]/10 text-[#A4505B]',
      }

  return (
    <section aria-label="Forecast error metrics" className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="surface-card overflow-hidden">
        <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#E4DFD2] bg-[#FBFAF6] px-5 py-3.5 sm:px-6">
          <div className="flex items-center gap-2">
            <h3 className="display text-[20px] text-[#15262B]">Historical forecast accuracy</h3>
            <span className="rounded-full bg-[#0F766E]/10 px-2.5 py-0.5 font-mono text-[10px] font-medium text-[#0F766E]">
              Settlement periods
            </span>
          </div>
          <p className="num text-[12px] font-medium text-[#5C6A68]">
            {scopeLabel} {isoShort(params.from)}
            {params.from !== params.to && `–${isoShort(params.to)}`} · {mw(c.matched)} of {mw(c.total)} half-hours matched (
            {c.total ? ((c.matched / c.total) * 100).toFixed(1) : 0}%)
          </p>
        </div>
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
            badge={biasBadge}
          />
          <Kpi
            name="P90 error"
            value={mw(s.p90)}
            helper="90% of matched half-hours had absolute error below this limit"
          />
        </div>
      </div>

      <aside className="surface-card flex flex-col justify-between gap-4 border-[#D6D0C2] bg-[#EAE6DA] p-5 sm:p-6 shadow-sm">
        <div>
          <div className="flex items-center justify-between">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#5C6A68]">
              Evaluation summary
            </p>
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#0F766E]">
              <CheckCircle2 size={13} aria-hidden="true" /> Reconciled
            </span>
          </div>
          <p className="display mt-3 text-[19px] leading-[1.35] text-[#15262B]">
            Forecasts ran <strong className="num font-semibold">{mw(Math.abs(s.bias))} MW {biasLabel}</strong> on average.
            90% of evaluated periods had error ≤ <strong className="num font-semibold">{mw(s.p90)} MW</strong>.
          </p>
          <p className="mt-3 text-[13px] leading-[1.55] text-[#435150]">
            {view.insight ||
              (isOverforecast
                ? 'Over-forecast bias: day-ahead forecasts sat above metered wind generation across the evaluated period.'
                : 'Under-forecast bias: day-ahead forecasts sat below metered wind generation across the evaluated period.')}
          </p>
        </div>
        <p className="border-t border-[#D6D0C2]/70 pt-3 text-[11px] leading-relaxed text-[#5C6A68]">
          Descriptive historical evaluation of the selected Elexon BMRS sample only. No root causes asserted; no trading or purchasing advice provided.
        </p>
      </aside>
    </section>
  )
}
