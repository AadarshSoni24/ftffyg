// frontend/src/components/States.tsx
import { AlertTriangle, Info, RefreshCw, RotateCcw, Wind } from 'lucide-react'

/** Intentional editorial preloader matching the full-bleed Hero silhouette. */
export function Skeleton() {
  return (
    <div
      className="flex min-h-[calc(100dvh-4.75rem)] w-full flex-col items-center justify-center border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-6 text-center"
      aria-busy="true"
      aria-label="Loading dashboard telemetry"
    >
      <div className="grid size-12 place-items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--accent-solid)]">
        <Wind size={22} strokeWidth={1.75} aria-hidden="true" />
      </div>
      <h2 className="section-title mt-5 text-[var(--text-primary)]">Loading UK wind telemetry</h2>
      <p className="body-card mt-1.5 text-[var(--text-secondary)]">
        Reconciling 1,488 Elexon BMRS settlement periods in UTC
      </p>
      <div className="mt-6 h-1 w-48 max-w-full overflow-hidden rounded-full bg-[var(--bg-inset)]" aria-hidden="true">
        <div className="h-full w-1/2 animate-pulse rounded-full bg-[var(--accent-solid)] motion-reduce:animate-none" />
      </div>
    </div>
  )
}

export function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <div
      role="alert"
      className="body-card grid w-full place-items-center gap-4 border-y border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-20 text-center"
    >
      <div className="grid size-12 place-items-center rounded-full bg-[var(--bg-inset)] text-[var(--status-over)]">
        <AlertTriangle size={22} aria-hidden="true" />
      </div>
      <div>
        <h3 className="card-title text-[var(--text-primary)]">
          Unable to load forecast analytics
        </h3>
        <p className="body-card mt-1.5 max-w-md text-[var(--text-secondary)]">
          The dashboard could not reach the API. The server may still be starting up or offline.
        </p>
      </div>
      <button
        type="button"
        onClick={onRetry}
        className="focus-ring btn-press btn-card inline-flex items-center gap-2 rounded-lg bg-[var(--btn-solid-bg)] px-5 py-2.5 text-[var(--btn-solid-fg)] hover:bg-[var(--btn-solid-hover)]"
      >
        <RefreshCw size={14} aria-hidden="true" />
        <span>Retry connection</span>
      </button>
    </div>
  )
}

export function EmptyState({ message, onReset }: { message?: string; onReset: () => void }) {
  return (
    <div className="body-card grid w-full place-items-center gap-4 border-y border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-16 text-center">
      <div className="grid size-11 place-items-center rounded-full bg-[var(--bg-inset)] text-[var(--text-secondary)]">
        <Info size={20} aria-hidden="true" />
      </div>
      <div>
        <h3 className="card-title text-[var(--text-primary)]">
          {message || 'No data available for selection'}
        </h3>
        <p className="body-card mt-1 text-[var(--text-secondary)]">
          Try widening the delivery range or adjusting the decision cutoff.
        </p>
      </div>
      <button
        type="button"
        onClick={onReset}
        className="focus-ring btn-press btn-card inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-[var(--text-primary)] hover:border-[var(--border-strong)]"
      >
        <RotateCcw size={14} className="text-[var(--accent-solid)]" aria-hidden="true" />
        <span>Reset to default range</span>
      </button>
    </div>
  )
}
