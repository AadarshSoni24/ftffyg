// frontend/src/components/Header.tsx
import { useEffect, useRef, useState } from 'react'
import { ChevronDown, Database, HelpCircle, Wind } from 'lucide-react'
import { SOURCE } from '../api.ts'
import ThemeToggle, { type ThemeMode } from './ThemeToggle.tsx'

interface HeaderProps {
  variant?: 'hero' | 'standalone'
  theme: ThemeMode
  onToggleTheme: (next: ThemeMode) => void
}

export default function Header({ variant = 'hero', theme, onToggleTheme }: HeaderProps) {
  const [openMenu, setOpenMenu] = useState<'datasets' | 'methodology' | null>(null)
  const headerRef = useRef<HTMLElement>(null)
  const isHero = variant === 'hero'

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpenMenu(null)
    }
    function handleClickOutside(e: MouseEvent) {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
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

  const toggle = (name: 'datasets' | 'methodology') =>
    setOpenMenu((prev) => (prev === name ? null : name))

  const focusRingClass = isHero ? 'focus-ring-light' : 'focus-ring'
  const textPrimary = isHero ? 'text-[#FFFFFF]' : 'text-[var(--text-primary)]'
  const navLinkClass = isHero
    ? 'text-[#E3EAE9] hover:text-[#FFFFFF]'
    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'

  return (
    <header
      ref={headerRef}
      role="banner"
      className="relative z-30 flex flex-wrap items-center justify-between gap-4 sm:gap-6"
    >
      <div className="flex items-center gap-3">
        <span
          className={`grid size-9 shrink-0 place-items-center rounded-lg border ${
            isHero
              ? 'border-white/25 bg-white/10 text-white backdrop-blur-xs'
              : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)]'
          }`}
          aria-hidden="true"
        >
          <Wind size={18} strokeWidth={1.75} />
        </span>
        <h1 className={`section-title ${textPrimary}`}>UK Wind Monitor</h1>
      </div>

      <nav aria-label="Primary navigation" className="flex flex-wrap items-center gap-3.5 sm:gap-6">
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
            className="nav-dropdown fixed left-4 right-4 top-20 z-40 rounded-xl border border-white/15 bg-[#11151B]/95 p-4 text-[#FFFFFF] shadow-2xl backdrop-blur-md sm:absolute sm:left-auto sm:right-0 sm:top-[calc(100%+0.75rem)] sm:w-[19.5rem]"
          >
            <p className="body-card font-medium text-[#9EDAD1]">Official Elexon BMRS</p>
            <ul className="mt-3 grid gap-3">
              <li className="rounded-lg bg-white/5 p-3">
                <div className="flex items-center gap-2">
                  <Database size={14} className="shrink-0 text-[#5EEAD4]" aria-hidden="true" />
                  <p className="body-card font-medium text-white">FUELHH metered actuals</p>
                </div>
                <p className="mt-1 text-[0.8125rem] leading-snug text-[#C4D3D0]">
                  30-minute GB transmission wind outturn across 1,488 settlement periods.
                </p>
              </li>
              <li className="rounded-lg bg-white/5 p-3">
                <div className="flex items-center gap-2">
                  <Database size={14} className="shrink-0 text-[#5EEAD4]" aria-hidden="true" />
                  <p className="body-card font-medium text-white">WINDFOR forecasts</p>
                </div>
                <p className="mt-1 text-[0.8125rem] leading-snug text-[#C4D3D0]">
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
            className="nav-dropdown fixed left-4 right-4 top-20 z-40 rounded-xl border border-white/15 bg-[#11151B]/95 p-4 text-[#FFFFFF] shadow-2xl backdrop-blur-md sm:absolute sm:left-auto sm:right-0 sm:top-[calc(100%+0.75rem)] sm:w-[19rem]"
          >
            <ul className="grid gap-4">
              <li className="flex items-start gap-2.5">
                <HelpCircle size={15} className="mt-0.5 shrink-0 text-[#5EEAD4]" aria-hidden="true" />
                <div>
                  <p className="body-card font-medium text-white">Day-ahead cutoff selection</p>
                  <p className="mt-0.5 text-[0.8125rem] leading-snug text-[#C4D3D0]">
                    Picks the latest forecast published on or before your Day D−1 cutoff gate.
                  </p>
                </div>
              </li>
              <li>
                <p className="body-card font-medium text-white">Error sign convention</p>
                <p className="mt-0.5 text-[0.8125rem] leading-snug text-[#C4D3D0]">
                  Error equals forecast minus actual. Positive values indicate over-forecasting.
                </p>
              </li>
              <li>
                <p className="body-card font-medium text-white">Hindcast suppression</p>
                <p className="mt-0.5 text-[0.8125rem] leading-snug text-[#C4D3D0]">
                  Post-delivery assimilation rows are excluded automatically.
                </p>
              </li>
            </ul>
          </div>
        </div>

        <ThemeToggle theme={theme} onToggle={onToggleTheme} variant={variant} />

        <a
          href="#analysis-controls"
          className={`${focusRingClass} btn-press btn-outside inline-flex items-center rounded-full px-4 py-2 ${
            isHero
              ? 'bg-[#FFFFFF] text-[#11181C] hover:bg-[#F3F5F7]'
              : 'bg-[var(--btn-solid-bg)] text-[var(--btn-solid-fg)] hover:bg-[var(--btn-solid-hover)]'
          }`}
        >
          Explore data
        </a>
      </nav>
    </header>
  )
}
