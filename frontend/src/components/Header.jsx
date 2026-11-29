// frontend/src/components/Header.jsx
import { useEffect, useRef, useState } from 'react'
import { CheckCircle, Database, HelpCircle, Wind } from 'lucide-react'
import { SOURCE } from '../api.js'

export default function Header() {
  const [activeTooltip, setActiveTooltip] = useState(null)
  const headerRef = useRef(null)

  // Dismiss tooltips on Escape key or outside click
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape') setActiveTooltip(null)
    }
    function handleClickOutside(e) {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setActiveTooltip(null)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('mousedown', handleClickOutside)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  return (
    <header ref={headerRef} role="banner" className="flex flex-wrap items-center justify-between gap-4 py-1">
      <div className="flex items-center gap-3.5">
        <span className="grid size-10 place-items-center rounded-lg border border-[#15262B] bg-[#FBFAF6] text-[#15262B] shadow-[0_1px_3px_rgba(21,38,43,0.06)]" aria-hidden="true">
          <Wind size={20} strokeWidth={1.85} />
        </span>
        <div>
          <h1 className="display text-[26px] leading-tight text-[#15262B] sm:text-[28px]">
            UK Wind Forecast Monitor
          </h1>
          <p className="mt-0.5 font-mono text-[11px] font-medium tracking-[0.08em] text-[#5C6A68]">
            National wind generation · delivery days for January 2026 purchase decisions (2 Jan – 1 Feb 2026) · all times UTC
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        {/* Tooltip: Methodology / How forecasts are chosen */}
        <div className="group relative inline-flex">
          <button
            type="button"
            className="focus-ring btn-press inline-flex items-center gap-1.5 rounded-full border border-[#D6D0C2] bg-[#FBFAF6] px-3 py-1.5 text-[12px] font-medium text-[#435150] shadow-sm hover:border-[#15262B] hover:text-[#15262B]"
            aria-describedby="tip-cutoff"
            aria-expanded={activeTooltip === 'cutoff'}
            onClick={() => setActiveTooltip((prev) => (prev === 'cutoff' ? null : 'cutoff'))}
          >
            <HelpCircle size={14} className="text-[#0F766E]" aria-hidden="true" />
            <span>How forecasts are chosen</span>
          </button>
          <div
            id="tip-cutoff"
            role="tooltip"
            className={`tip right-0 ${activeTooltip === 'cutoff' ? '!opacity-100 !pointer-events-auto !scale-100 !translate-y-0' : ''}`}
          >
            <p className="font-semibold text-white">Decision Cutoff Matching</p>
            <p className="mt-1 text-[#D6D0C2]">
              For each 30-minute delivery half-hour, the monitor selects the latest available forecast vintage published on or before your decision cutoff.
            </p>
          </div>
        </div>

        {/* Tooltip: Data Source */}
        <div className="group relative inline-flex">
          <button
            type="button"
            className="focus-ring btn-press inline-flex items-center gap-1.5 rounded-full border border-[#0F766E]/30 bg-[#F1F8F6] px-3 py-1.5 font-mono text-[11px] font-medium text-[#0F766E] shadow-sm hover:border-[#0F766E] hover:bg-[#E6F3F0]"
            aria-describedby="tip-source"
            aria-expanded={activeTooltip === 'source'}
            onClick={() => setActiveTooltip((prev) => (prev === 'source' ? null : 'source'))}
          >
            <span className="size-2 rounded-full bg-[#0F766E] animate-pulse motion-reduce:animate-none" aria-hidden="true" />
            <span>Elexon BMRS Verified</span>
          </button>
          <div
            id="tip-source"
            role="tooltip"
            className={`tip right-0 ${activeTooltip === 'source' ? '!opacity-100 !pointer-events-auto !scale-100 !translate-y-0' : ''}`}
          >
            <div className="flex items-center gap-1.5 font-semibold text-white">
              <Database size={13} className="text-[#14B8A6]" aria-hidden="true" />
              <span>Official BMRS Datasets</span>
            </div>
            <p className="mt-1 text-[#D6D0C2]">{SOURCE.note}</p>
            <p className="mt-1.5 text-[11px] font-mono text-[#14B8A6]">Datasets: {SOURCE.datasets.join(', ')}</p>
          </div>
        </div>
      </div>
    </header>
  )
}
