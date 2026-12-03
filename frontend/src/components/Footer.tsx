// frontend/src/components/Footer.tsx
import { ChevronDown } from 'lucide-react'
import { SOURCE } from '../api.ts'

export default function Footer() {
  return (
    <footer role="contentinfo" className="grid w-full gap-6 border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] pt-8 text-[var(--text-secondary)]">
      <div className="body-outside flex flex-wrap items-center justify-between gap-3 px-4 sm:px-8 lg:px-10">
        <p>
          Data sources: Elexon BMRS {SOURCE.datasets.join(' and ')}. 30-minute settlement periods in UTC.
        </p>
        <p>Reconciled backend metrics</p>
      </div>

      <div className="px-4 sm:px-8 lg:px-10">
        <details className="group body-card overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <summary className="focus-ring flex cursor-pointer list-none items-center justify-between px-5 py-4 text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle)] sm:px-6">
            <span className="card-title">Methodology and scope boundaries</span>
            <ChevronDown
              size={16}
              className="shrink-0 text-[var(--text-secondary)] transition-transform duration-200 group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>
          <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-5 sm:px-6">
            <ul className="body-card grid list-disc gap-2.5 pl-5 text-[var(--text-secondary)]">
              <li>
                <strong className="font-medium text-[var(--text-primary)]">Scope:</strong> Delivery days whose Day D−1 procurement decision falls in January 2026: 2 January 2026 through 1 February 2026 (31 days, 1,488 half-hours).
              </li>
              <li>
                <strong className="font-medium text-[var(--text-primary)]">Day-ahead decision rule:</strong> For delivery half-hour target time <em>t</em> on Day D, the default cutoff <em>c</em> is 09:00 UTC on Day D−1, selecting the latest WINDFOR run with publishTime ≤ <em>c</em>.
              </li>
              <li>
                <strong className="font-medium text-[var(--text-primary)]">Fixed horizon mode:</strong> Selects the latest forecast published at least <em>h</em> hours before delivery start (publishTime ≤ <em>t − h</em>).
              </li>
              <li>
                <strong className="font-medium text-[var(--text-primary)]">Error sign convention:</strong> Signed error <em>e = forecast − actual</em>. Positive values indicate over-forecasting; negative values indicate under-forecasting.
              </li>
              <li>
                <strong className="font-medium text-[var(--text-primary)]">Metrics:</strong> MAE = mean(|e|); RMSE = √(mean(e²)); Bias = mean(e); P90 = 90th percentile of |e| (linear interpolation).
              </li>
              <li>
                <strong className="font-medium text-[var(--text-primary)]">Single source of truth:</strong> All metrics, histograms, and daily breakdowns are computed deterministically on the backend.
              </li>
            </ul>
          </div>
        </details>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 px-4 text-[0.8125rem] text-[var(--text-secondary)] sm:px-8 lg:px-10">
        <span>UK Wind Forecast Monitor, Day-Ahead Procurement Analytics</span>
        <span>All timestamps in UTC</span>
      </div>

      {/* Zero-Slop Principle #6: Edge-to-edge oversized architectural wordmark */}
      <div className="w-full overflow-hidden pt-2 select-none" aria-hidden="true">
        <p
          className="w-full whitespace-nowrap text-center font-medium leading-[0.88] tracking-[-0.02em] text-[var(--wordmark-color)]"
          style={{ fontSize: 'clamp(1.9rem, 11vw, 10.5rem)' }}
        >
          UK WIND MONITOR
        </p>
      </div>
    </footer>
  )
}
