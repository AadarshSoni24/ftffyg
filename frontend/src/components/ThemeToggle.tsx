// frontend/src/components/ThemeToggle.tsx
import { useEffect, useRef } from 'react'
import '../lib/eclipse.js'

export type ThemeMode = 'light' | 'dark'

interface ThemeToggleProps {
  theme: ThemeMode
  onToggle: (next: ThemeMode) => void
  variant?: 'hero' | 'standalone'
}

export default function ThemeToggle({ theme, onToggle, variant = 'hero' }: ThemeToggleProps) {
  const elRef = useRef<HTMLElement & { checked: boolean; toggle: () => void }>(null)
  const isDark = theme === 'dark'

  useEffect(() => {
    const el = elRef.current
    if (!el) return
    if (el.checked !== isDark) {
      el.checked = isDark
    }
  }, [isDark])

  useEffect(() => {
    const el = elRef.current
    if (!el) return
    const handleChange = (e: Event) => {
      const detail = (e as CustomEvent<{ checked: boolean }>).detail
      const next: ThemeMode = detail?.checked ? 'dark' : 'light'
      if (next !== theme) {
        onToggle(next)
      }
    }
    el.addEventListener('change', handleChange)
    return () => el.removeEventListener('change', handleChange)
  }, [theme, onToggle])

  const focusClass = variant === 'hero' ? 'focus-ring-light' : 'focus-ring'

  return (
    <div className="inline-flex items-center gap-2">
      <button
        type="button"
        onClick={() => onToggle(isDark ? 'light' : 'dark')}
        aria-pressed={isDark}
        aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
        className={`${focusClass} relative block h-[34px] w-[58px] overflow-hidden rounded-full border border-white/25 bg-[#050b1f] shadow-sm transition-transform duration-150 active:scale-95`}
      >
        <tg-eclipse
          ref={elRef}
          checked={isDark}
          fill="0.92"
          className="pointer-events-none block h-full w-full"
          aria-hidden="true"
        />
      </button>
    </div>
  )
}
