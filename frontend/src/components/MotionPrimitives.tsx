// frontend/src/components/MotionPrimitives.tsx
import type { ComponentPropsWithoutRef, ElementType, MouseEvent, ReactNode } from 'react'
import { useEffect, useRef, useState } from 'react'
import { mw } from '../lib/format.ts'

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

interface BlurTextProps {
  text: string
  baseDelay?: number
  stagger?: number
  className?: string
}

/** Word-by-word blur reveal preserving a continuous accessible string. */
export function BlurText({ text, baseDelay = 120, stagger = 45, className = '' }: BlurTextProps) {
  const words = text.split(' ')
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

interface CountUpProps {
  value: number | null | undefined
  formatter?: (v: number | null | undefined) => string
  duration?: number
}

/** Smooth KPI counter interpolating between previous and current values. */
export function CountUp({ value, formatter = mw, duration = 460 }: CountUpProps) {
  const [display, setDisplay] = useState<number | null | undefined>(value)
  const prevRef = useRef<number | null | undefined>(value)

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

    const tick = (now: number) => {
      const elapsed = now - start
      const t = Math.min(1, elapsed / duration)
      const eased = 1 - Math.pow(1 - t, 3)
      setDisplay(from + (to - from) * eased)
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

type SpotlightCardProps<T extends ElementType = 'div'> = {
  as?: T
  children: ReactNode
  className?: string
  spotlightColor?: string
} & Omit<ComponentPropsWithoutRef<T>, 'as' | 'children' | 'className'>

/** Cursor-tracking radial spotlight surface with zero React re-renders on move. */
export function SpotlightCard<T extends ElementType = 'div'>({
  as,
  children,
  className = '',
  spotlightColor,
  style,
  onMouseMove,
  ...props
}: SpotlightCardProps<T>) {
  const Component = (as || 'div') as ElementType
  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--spot-x', `${e.clientX - rect.left}px`)
    e.currentTarget.style.setProperty('--spot-y', `${e.clientY - rect.top}px`)
    if (typeof onMouseMove === 'function') {
      onMouseMove(e as never)
    }
  }

  return (
    <Component
      onMouseMove={handleMouseMove}
      style={spotlightColor ? { ...style, '--spot-color': spotlightColor } : style}
      className={`spotlight-card relative overflow-hidden ${className}`}
      {...props}
    >
      <div className="spotlight-layer pointer-events-none absolute inset-0 z-0" aria-hidden="true" />
      <div className="relative z-10 h-full">{children}</div>
    </Component>
  )
}
