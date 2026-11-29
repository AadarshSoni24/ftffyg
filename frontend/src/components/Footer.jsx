// frontend/src/components/Footer.jsx
import { ChevronDown, ExternalLink, ShieldCheck } from 'lucide-react'
import { SOURCE } from '../api.js'

export default function Footer() {
  return (
    <footer role="contentinfo" className="mt-4 grid gap-4 border-t border-[#D6D0C2] pt-6 text-[12px] leading-[1.6] text-[#5C6A68]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p>
          Data sources: official Elexon BMRS <span className="font-mono font-medium text-[#15262B]">{SOURCE.datasets.join(' & ')}</span>.
          Resolution: 30-minute settlement periods, UTC.
        </p>
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#0F766E]">
          <ShieldCheck size={14} aria-hidden="true" />
          <span>Deterministically reconciled backend</span>
        </span>
      </div>

      <details className="group surface-card overflow-hidden rounded-xl border border-[#D6D0C2] bg-[#FBFAF6]">
        <summary className="focus-ring flex cursor-pointer list-none items-center justify-between px-5 py-3.5 text-[13px] font-semibold text-[#15262B] transition-colors hover:bg-[#EAE6DA]/40">
          <span>Methodology & Scope Boundaries</span>
          <ChevronDown
            size={16}
            className="text-[#5C6A68] transition-transform duration-200 group-open:rotate-180"
            aria-hidden="true"
          />
        </summary>
        <div className="border-t border-[#E4DFD2] px-5 py-4 bg-[#FBFAF6]">
          <ul className="grid list-disc gap-2 pl-5 text-[12px] text-[#435150]">
            <li>
              <strong>Scope:</strong> Evaluates delivery days whose Day D−1 procurement decision falls in January 2026: 2 January 2026 through 1 February 2026 (31 delivery days, 1,488 half-hours total).
            </li>
            <li>
              <strong>Day-Ahead Decision Rule:</strong> For any delivery half-hour target time <em>t</em> on Day D, the procurement cutoff <em>c</em> is 09:00 UTC on Day D−1. The forecast assigned is the latest WINDFOR run with publishTime ≤ <em>c</em>.
            </li>
            <li>
              <strong>Fixed Horizon Mode:</strong> Evaluates the latest forecast published at least <em>h</em> hours before delivery start (publishTime ≤ <em>t − h</em>).
            </li>
            <li>
              <strong>Error Sign Convention:</strong> Signed error <em>e = forecast − actual</em>. Positive error indicates over-forecast (forecast exceeded metered generation); negative error indicates under-forecast.
            </li>
            <li>
              <strong>Metrics:</strong> MAE = mean(|e|); RMSE = √(mean(e²)); Bias = mean(e); P90 = 90th percentile of |e| (nearest-rank).
            </li>
            <li>
              <strong>Single Source of Truth:</strong> All metrics, histograms, and daily summaries are computed deterministically on the backend and mathematically reconciled.
            </li>
          </ul>
        </div>
      </details>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-[11px] text-[#7A8A84]">
        <span>UK Wind Forecast Monitor · Electricity Day-Ahead Procurement Analytics</span>
        <span>All timestamps recorded in Coordinated Universal Time (UTC)</span>
      </div>
    </footer>
  )
}
