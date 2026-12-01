// frontend/src/components/Header.jsx
import { useEffect, useRef, useState } from 'react'
import { ChevronDown, Database, HelpCircle, Wind } from 'lucide-react'
import { SOURCE } from '../api.js'

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const headerRef = useRef(null)

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    function handleClickOutside(e) {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setMenuOpen(false)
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
    <header ref={headerRef} role="banner" className="flex flex-wrap items-center justify-between gap-6">
      <div className="flex items-center gap-3.5">
        <span
          className="grid size-10 place-items-center rounded-lg border border-[#D6D0C2] bg-[#FBFAF6] text-[#15262B]"
          aria-hidden="true"
        >
          <Wind size={20} strokeWidth={1.75} />
        </span>
        <div>
          <h1 className="section-title text-[#15262B]">
            UK Wind Forecast Monitor
          </h1>
          <p className="body-outside mt-0.5 text-[#5C6A68]">
            National wind generation · 2 Jan – 1 Feb 2026 · UTC
          </p>
        </div>
      </div>

      {/* Navigation Dropdown (single clean control, no decorative pills) */}
      <nav aria-label="Methodology reference" className="relative">
        <button
          type="button"
          className="focus-ring btn-press btn-outside inline-flex items-center gap-2 rounded-lg border border-[#D6D0C2] bg-[#FBFAF6] px-3.5 py-2 text-[#15262B] shadow-xs hover:border-[#15262B]"
          aria-expanded={menuOpen}
          aria-controls="methodology-dropdown"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <span>Methodology</span>
          <ChevronDown
            size={15}
            className={`text-[#5C6A68] transition-transform duration-150 ${menuOpen ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>

        <div
          id="methodology-dropdown"
          data-open={menuOpen}
          className="nav-dropdown surface-card absolute right-0 top-[calc(100%+8px)] z-30 w-[320px] p-4 shadow-xl"
        >
          <ul className="grid gap-3.5">
            <li className="flex items-start gap-2.5">
              <HelpCircle size={16} className="mt-0.5 shrink-0 text-[#0F766E]" aria-hidden="true" />
              <div>
                <p className="body-card font-medium text-[#15262B]">Decision Cutoff Matching</p>
                <p className="mt-0.5 text-[13px] leading-snug text-[#5C6A68]">
                  Selects the latest forecast published on or before your D−1 cutoff or lead-time gate.
                </p>
              </div>
            </li>
            <li className="flex items-start gap-2.5 border-t border-[#E4DFD2] pt-3">
              <Database size={16} className="mt-0.5 shrink-0 text-[#0F766E]" aria-hidden="true" />
              <div>
                <p className="body-card font-medium text-[#15262B]">Elexon BMRS Datasets</p>
                <p className="mt-0.5 text-[13px] leading-snug text-[#5C6A68]">
                  {SOURCE.datasets.join(' and ')} bundled offline with all times in explicit UTC.
                </p>
              </div>
            </li>
          </ul>
        </div>
      </nav>
    </header>
  )
}
