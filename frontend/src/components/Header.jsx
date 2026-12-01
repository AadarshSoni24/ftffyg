// frontend/src/components/Header.jsx
import { useEffect, useRef, useState } from 'react'
import { ArrowRight, ChevronDown, Database, HelpCircle, Wind } from 'lucide-react'
import { SOURCE } from '../api.js'

export default function Header({ variant = 'hero' }) {
  const [openMenu, setOpenMenu] = useState(null)
  const headerRef = useRef(null)
  const isHero = variant === 'hero'

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape') setOpenMenu(null)
    }
    function handleClickOutside(e) {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setOpenMenu(null)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('mousedown', handleClickOutside)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  const toggle = (name) => setOpenMenu((prev) => (prev === name ? null : name))

  const focusRingClass = isHero ? 'focus-ring-light' : 'focus-ring'
  const textPrimary = isHero ? 'text-[#FBFAF6]' : 'text-[#15262B]'
  const navLinkClass = isHero
    ? 'text-[#FBFAF6]/90 hover:text-white'
    : 'text-[#384A48] hover:text-[#15262B]'

  return (
    <header
      ref={headerRef}
      role="banner"
      className="relative z-30 flex flex-wrap items-center justify-between gap-6"
    >
      {/* Clean brand lockup */}
      <div className="flex items-center gap-3">
        <span
          className={`grid size-9 place-items-center rounded-lg border ${
            isHero
              ? 'border-white/25 bg-white/10 text-white backdrop-blur-xs'
              : 'border-[#D6D0C2] bg-[#FBFAF6] text-[#15262B]'
          }`}
          aria-hidden="true"
        >
          <Wind size={18} strokeWidth={1.75} />
        </span>
        <div>
          <h1 className={`section-title ${textPrimary}`}>
            UK Wind Monitor
          </h1>
        </div>
      </div>

      {/* Video-style clean navigation + dropdowns + primary pill CTA */}
      <nav aria-label="Primary navigation" className="flex flex-wrap items-center gap-5 sm:gap-7">
        {/* Datasets Dropdown */}
        <div className="relative">
          <button
            type="button"
            className={`${focusRingClass} btn-outside inline-flex items-center gap-1 rounded-md py-1 transition-colors ${navLinkClass}`}
            aria-expanded={openMenu === 'datasets'}
            aria-controls="nav-datasets"
            onClick={() => toggle('datasets')}
          >
            <span>Datasets</span>
            <ChevronDown
              size={14}
              className={`transition-transform duration-150 ${openMenu === 'datasets' ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>

          <div
            id="nav-datasets"
            data-open={openMenu === 'datasets'}
            className="nav-dropdown absolute right-0 top-[calc(100%+12px)] z-40 w-[310px] rounded-xl border border-white/15 bg-[#122227]/95 p-4 text-[#FBFAF6] shadow-2xl backdrop-blur-md"
          >
            <p className="eyebrow text-[#8FA8A3]">Official Elexon BMRS</p>
            <ul className="mt-3 grid gap-3">
              <li className="rounded-lg border border-white/10 bg-white/5 p-3">
                <div className="flex items-center gap-2">
                  <Database size={14} className="text-[#2DD4BF]" aria-hidden="true" />
                  <p className="body-card font-medium text-white">FUELHH (Metered Actuals)</p>
                </div>
                <p className="mt-1 text-[13px] leading-snug text-[#C4D3D0]">
                  30-minute GB transmission wind outturn across 1,488 settlement periods.
                </p>
              </li>
              <li className="rounded-lg border border-white/10 bg-white/5 p-3">
                <div className="flex items-center gap-2">
                  <Database size={14} className="text-[#2DD4BF]" aria-hidden="true" />
                  <p className="body-card font-medium text-white">WINDFOR (Forecasts)</p>
                </div>
                <p className="mt-1 text-[13px] leading-snug text-[#C4D3D0]">
                  {SOURCE.datasets[1]} hourly vintages bundled offline in explicit UTC.
                </p>
              </li>
            </ul>
          </div>
        </div>

        {/* Methodology Dropdown */}
        <div className="relative">
          <button
            type="button"
            className={`${focusRingClass} btn-outside inline-flex items-center gap-1 rounded-md py-1 transition-colors ${navLinkClass}`}
            aria-expanded={openMenu === 'methodology'}
            aria-controls="nav-methodology"
            onClick={() => toggle('methodology')}
          >
            <span>Methodology</span>
            <ChevronDown
              size={14}
              className={`transition-transform duration-150 ${openMenu === 'methodology' ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>

          <div
            id="nav-methodology"
            data-open={openMenu === 'methodology'}
            className="nav-dropdown absolute right-0 top-[calc(100%+12px)] z-40 w-[300px] rounded-xl border border-white/15 bg-[#122227]/95 p-4 text-[#FBFAF6] shadow-2xl backdrop-blur-md"
          >
            <ul className="grid gap-3">
              <li className="flex items-start gap-2.5">
                <HelpCircle size={15} className="mt-0.5 shrink-0 text-[#2DD4BF]" aria-hidden="true" />
                <div>
                  <p className="body-card font-medium text-white">D−1 Cutoff Selection</p>
                  <p className="mt-0.5 text-[13px] leading-snug text-[#C4D3D0]">
                    Picks the latest forecast published on or before your Day D−1 cutoff gate.
                  </p>
                </div>
              </li>
              <li className="border-t border-white/10 pt-3">
                <p className="body-card font-medium text-white">Error Sign Convention</p>
                <p className="mt-0.5 text-[13px] leading-snug text-[#C4D3D0]">
                  Error = forecast − actual. Positive values indicate over-forecasting.
                </p>
              </li>
              <li className="border-t border-white/10 pt-3">
                <p className="body-card font-medium text-white">Hindcast Suppression</p>
                <p className="mt-0.5 text-[13px] leading-snug text-[#C4D3D0]">
                  Post-delivery runs (publishTime &gt; targetTime) are excluded automatically.
                </p>
              </li>
            </ul>
          </div>
        </div>

        {/* Video-style solid pill CTA with Arrow Shift */}
        <a
          href="#analysis-controls"
          className={`${focusRingClass} btn-press btn-arrow btn-outside inline-flex items-center gap-2 rounded-full px-4 py-2 ${
            isHero
              ? 'bg-[#FBFAF6] text-[#15262B] hover:bg-white'
              : 'bg-[#15262B] text-[#FBFAF6] hover:bg-[#1E3D46]'
          }`}
        >
          <span>Explore data</span>
          <ArrowRight size={14} className="arrow-icon" aria-hidden="true" />
        </a>
      </nav>
    </header>
  )
}
