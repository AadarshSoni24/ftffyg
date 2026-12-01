// frontend/src/components/MotionPrimitives.jsx
import { useEffect, useRef, useState } from 'react'
import { mw } from '../lib/format.js'

function prefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * React Bits / MotionSites-inspired word-by-word blur-to-sharp reveal.
 * Preserves a continuous accessible string via sr-only + aria-hidden spans.
 */
export function BlurText({ text, baseDelay = 120, stagger = 45, className = '' }) {
  const words = String(text || '').split(' ')
  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="inline">
        {words.map((word, idx) => (
          <span
            key={`${text}-${idx}`}
            className="blur-word inline-block"
            style={{ animationDelay: `${baseDelay + idx * stagger}ms` }}
          >
            {word}
            {idx < words.length - 1 ? '\u00A0' : ''}
          </span>
        ))}
      </span>
    </span>
  )
}

/**
 * React Bits-inspired smooth KPI counter with tabular-nums stability.
 * Interpolates smoothly from the previous numeric value to the new target.
 */
export function CountUp({ value, formatter = mw, duration = 460 }) {
  const [display, setDisplay] = useState(value)
  const prevRef = useRef(value)

  useEffect(() => {
    if (value == null || Number.isNaN(value)) {
      prevRef.current = value
      setDisplay(value)
      return
    }

    const from = typeof prevRef.current === 'number' && !Number.isNaN(prevRef.current) ? prevRef.current : 0
    const to = value

    if (from === to || prefersReducedMotion()) {
      prevRef.current = to
      setDisplay(to)
      return
    }

    let rafId = 0
    const start = performance.now()

    const tick = (now) => {
      const elapsed = now - start
      const t = Math.min(1, elapsed / duration)
      // Ease out cubic
      const eased = 1 - Math.pow(1 - t, 3)
      const current = from + (to - from) * eased
      setDisplay(current)
      if (t < 1) {
        rafId = requestAnimationFrame(tick)
      } else {
        prevRef.current = to
        setDisplay(to)
      }
    }

    rafId = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(rafId)
      prevRef.current = to
    }
  }, [value, duration])

  return <>{formatter(display)}</>
}

/**
 * React Bits SpotlightCard + Unsloth-inspired liquid-glass telemetry container.
 * Updates CSS custom properties directly on pointer move (zero React re-renders).
 */
export function SpotlightCard({
  as: Component = 'div',
  children,
  className = '',
  spotlightColor = 'rgba(15, 118, 110, 0.08)',
  ...props
}) {
  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--spot-x', `${e.clientX - rect.left}px`)
    e.currentTarget.style.setProperty('--spot-y', `${e.clientY - rect.top}px`)
  }

  return (
    <Component
      onMouseMove={handleMouseMove}
      style={{ '--spot-color': spotlightColor }}
      className={`spotlight-card relative overflow-hidden ${className}`}
      {...props}
    >
      <div className="spotlight-layer pointer-events-none absolute inset-0 z-0" aria-hidden="true" />
      <div className="relative z-10 h-full">{children}</div>
    </Component>
  )
}
