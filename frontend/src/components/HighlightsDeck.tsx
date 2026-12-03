// frontend/src/components/HighlightsDeck.tsx
import { useMemo, useRef, useState } from 'react'
import type { DailySummary } from '../types/dashboard.ts'
import { SpotlightCard } from './MotionPrimitives.tsx'
import { dayMs } from '../lib/analysis.ts'
import { dayShort, mw, signedMw } from '../lib/format.ts'

interface HighlightsDeckProps {
  daily: DailySummary[]
  focusDate: string
  onFocus: (date: string) => void
}

interface HighlightCard {
  id: string
  title: string
  date: string
  metric: string
  detail: string
  tone: 'over' | 'under' | 'neutral'
}

export default function HighlightsDeck({ daily, focusDate, onFocus }: HighlightsDeckProps) {
  const scrollerRef = useRef<HTMLDivElement>(null)
  const [dragStartX, setDragStartX] = useState<number | null>(null)
  const [scrollOrigin, setScrollOrigin] = useState(0)

  const cards = useMemo<HighlightCard[]>(() => {
    if (!daily.length) return []

    const peakOver = [...daily].sort((a, b) => b.bias - a.bias)[0]
    const peakGen = [...daily].sort((a, b) => b.maxActual - a.maxActual)[0]
    const tightest = [...daily].sort((a, b) => a.mae - b.mae)[0]
    const peakUnder = [...daily].sort((a, b) => a.bias - b.bias)[0]

    return [
      {
        id: 'peak-over',
        title: 'Largest over-forecast',
        date: peakOver.date,
        metric: `${signedMw(peakOver.bias)} MW`,
        detail: `${dayShort(dayMs(peakOver.date))}, ${peakOver.shareOfMonthlyBias.toFixed(1)}% of monthly bias`,
        tone: peakOver.bias >= 0 ? 'over' : 'under',
      },
      {
        id: 'peak-gen',
        title: 'Highest metered wind',
        date: peakGen.date,
        metric: `${mw(peakGen.maxActual)} MW`,
        detail: `${dayShort(dayMs(peakGen.date))}, mean outturn ${mw(peakGen.avgActual)} MW`,
        tone: 'neutral',
      },
      {
        id: 'tightest',
        title: 'Lowest daily error',
        date: tightest.date,
        metric: `${mw(tightest.mae)} MW MAE`,
        detail: `${dayShort(dayMs(tightest.date))}, mean bias ${signedMw(tightest.bias)} MW`,
        tone: 'neutral',
      },
      {
        id: 'peak-under',
        title: 'Strongest under-forecast',
        date: peakUnder.date,
        metric: `${signedMw(peakUnder.bias)} MW`,
        detail: `${dayShort(dayMs(peakUnder.date))}, actual exceeded forecast`,
        tone: peakUnder.bias < 0 ? 'under' : 'over',
      },
    ]
  }, [daily])

  if (!cards.length) return null

  return (
    <section aria-label="Notable delivery days" className="grid w-full gap-4">
      <div className="flex flex-wrap items-baseline justify-between gap-3 px-4 sm:px-8 lg:px-10">
        <h3 className="section-title text-[var(--text-primary)]">Notable delivery days</h3>
        <p className="body-outside text-[var(--text-secondary)]">
          Select any card to inspect that day
        </p>
      </div>

      <div
        ref={scrollerRef}
        onPointerDown={(e) => {
          if (e.button !== 0 || !scrollerRef.current) return
          setDragStartX(e.clientX)
          setScrollOrigin(scrollerRef.current.scrollLeft)
        }}
        onPointerMove={(e) => {
          if (dragStartX == null || !scrollerRef.current) return
          scrollerRef.current.scrollLeft = scrollOrigin - (e.clientX - dragStartX)
        }}
        onPointerUp={() => setDragStartX(null)}
        onPointerCancel={() => setDragStartX(null)}
        className="grid w-full cursor-grab grid-cols-1 border-y border-[var(--border-subtle)] bg-[var(--bg-surface)] active:cursor-grabbing sm:grid-cols-2 xl:grid-cols-4 sm:max-xl:[&>*:nth-child(2n)]:border-l sm:max-xl:[&>*:nth-child(n+3)]:border-t max-sm:divide-y max-sm:divide-[var(--border-subtle)] xl:divide-x xl:divide-[var(--border-subtle)]"
      >
        {cards.map((card) => {
          const active = card.date === focusDate
          const metricColor =
            card.tone === 'over'
              ? 'text-[var(--status-over)]'
              : card.tone === 'under'
              ? 'text-[var(--status-under)]'
              : 'text-[var(--text-primary)]'

          return (
            <SpotlightCard
              key={card.id}
              as="button"
              type="button"
              onClick={() => onFocus(card.date)}
              aria-pressed={active}
              className={`focus-ring btn-press block w-full min-w-0 border-[var(--border-subtle)] px-4 py-5 text-left transition-colors duration-150 sm:px-8 xl:px-7 ${
                active ? 'bg-[var(--bg-subtle)]' : 'hover:bg-[var(--bg-subtle)]'
              }`}
            >
              <div className="flex h-full flex-col justify-between gap-3">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="card-title text-[var(--text-primary)]">{card.title}</span>
                  {active && (
                    <span className="text-[0.8125rem] font-medium text-[var(--accent-text)]">Active</span>
                  )}
                </div>
                <p className={`kpi-value num ${metricColor}`}>{card.metric}</p>
                <p className="body-card text-[var(--text-secondary)]">{card.detail}</p>
              </div>
            </SpotlightCard>
          )
        })}
      </div>
    </section>
  )
}
