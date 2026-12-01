// frontend/src/components/Footer.jsx
import { ChevronDown } from 'lucide-react'
import { SOURCE } from '../api.js'

export default function Footer() {
  return (
    <footer role="contentinfo" className="grid w-full gap-5 border-t border-[#D6D0C2] px-5 py-8 text-[#5C6A68] sm:px-8 lg:px-10">
      <div className="body-outside flex flex-wrap items-center justify-between gap-3">
        <p>
          Data sources: Elexon BMRS {SOURCE.datasets.join(' & ')}. 30-minute settlement periods in UTC.
        </p>
        <p>Reconciled backend metrics</p>
      </div>

      <details className="group body-card overflow-hidden rounded-xl border border-[#D6D0C2] bg-[#FBFAF6]">
        <summary className="focus-ring flex cursor-pointer list-none items-center justify-between px-6 py-4 text-[#15262B] transition-colors hover:bg-[#EAE6DA]/40">
          <span className="card-title">Methodology and scope boundaries</span>
          <ChevronDown
            size={16}
            className="text-[#5C6A68] transition-transform duration-200 group-open:rotate-180"
            aria-hidden="true"
          />
        </summary>
        <div className="border-t border-[#E4DFD2] bg-[#FBFAF6] px-6 py-5">
          <ul className="body-card grid list-disc gap-2.5 pl-5 text-[#384A48]">
            <li>
              <strong className="font-medium text-[#15262B]">Scope:</strong> Delivery days whose Day D−1 procurement decision falls in January 2026: 2 January 2026 through 1 February 2026 (31 days, 1,488 half-hours).
            </li>
            <li>
              <strong className="font-medium text-[#15262B]">Day-ahead decision rule:</strong> For delivery half-hour target time <em>t</em> on Day D, the default cutoff <em>c</em> is 09:00 UTC on Day D−1, selecting the latest WINDFOR run with publishTime ≤ <em>c</em>.
            </li>
            <li>
              <strong className="font-medium text-[#15262B]">Fixed horizon mode:</strong> Selects the latest forecast published at least <em>h</em> hours before delivery start (publishTime ≤ <em>t − h</em>).
            </li>
            <li>
              <strong className="font-medium text-[#15262B]">Error sign convention:</strong> Signed error <em>e = forecast − actual</em>. Positive values indicate over-forecasting; negative values indicate under-forecasting.
            </li>
            <li>
              <strong className="font-medium text-[#15262B]">Metrics:</strong> MAE = mean(|e|); RMSE = √(mean(e²)); Bias = mean(e); P90 = 90th percentile of |e| (linear interpolation).
            </li>
            <li>
              <strong className="font-medium text-[#15262B]">Single source of truth:</strong> All metrics, histograms, and daily breakdowns are computed deterministically on the backend.
            </li>
          </ul>
        </div>
      </details>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] text-[#5C6A68]">
        <span>UK Wind Forecast Monitor · Day-Ahead Procurement Analytics</span>
        <span>All timestamps in UTC</span>
      </div>
    </footer>
  )
}
