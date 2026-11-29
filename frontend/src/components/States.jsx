// frontend/src/components/States.jsx
import { AlertTriangle, Database, Info, RefreshCw, RotateCcw } from 'lucide-react'

const shimmer = 'animate-pulse bg-[#E4DFD2]/60 motion-reduce:animate-none'

export function Skeleton() {
  return (
    <div className="grid gap-6" aria-busy="true" aria-label="Loading dashboard data">
      {/* Hero Skeleton */}
      <div className="surface-card rounded-2xl p-6 sm:p-8 lg:p-10 border border-[#D6D0C2] bg-[#E9ECE4]/60">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <div className={`h-3 w-32 rounded ${shimmer}`} />
            <div className={`mt-3 h-14 w-3/4 rounded-lg ${shimmer}`} />
            <div className="mt-8 flex flex-wrap gap-8">
              <div className="space-y-2">
                <div className={`h-3 w-24 rounded ${shimmer}`} />
                <div className={`h-12 w-32 rounded ${shimmer}`} />
              </div>
              <div className="space-y-2">
                <div className={`h-3 w-24 rounded ${shimmer}`} />
                <div className={`h-10 w-28 rounded ${shimmer}`} />
              </div>
              <div className="space-y-2">
                <div className={`h-3 w-28 rounded ${shimmer}`} />
                <div className={`h-10 w-28 rounded ${shimmer}`} />
              </div>
            </div>
          </div>
          <div className="rounded-xl border border-[#D6D0C2] bg-[#FBFAF6]/70 p-5 space-y-4">
            <div className={`h-4 w-32 rounded ${shimmer}`} />
            <div className={`h-6 w-48 rounded ${shimmer}`} />
            <div className="grid grid-cols-2 gap-4 pt-3 border-t border-[#E4DFD2]">
              <div className={`h-8 w-24 rounded ${shimmer}`} />
              <div className={`h-8 w-24 rounded ${shimmer}`} />
            </div>
          </div>
        </div>
        {/* Timeline placeholder */}
        <div className="mt-8 space-y-2">
          <div className={`h-3 w-56 rounded ${shimmer}`} />
          <div className="flex h-16 items-end gap-1">
            {Array.from({ length: 31 }).map((_, i) => (
              <div
                key={i}
                className={`flex-1 rounded-t ${shimmer}`}
                style={{ height: `${30 + ((i * 7) % 65)}%` }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Controls Skeleton */}
      <div className="surface-card rounded-xl p-5 border border-[#D6D0C2] flex items-center justify-between">
        <div className="flex gap-4">
          <div className={`h-9 w-60 rounded-lg ${shimmer}`} />
          <div className={`h-9 w-44 rounded-lg ${shimmer}`} />
        </div>
        <div className={`h-9 w-28 rounded-lg ${shimmer}`} />
      </div>

      {/* Metrics Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="surface-card rounded-xl p-5 border border-[#D6D0C2] space-y-3">
            <div className={`h-3 w-20 rounded ${shimmer}`} />
            <div className={`h-10 w-32 rounded ${shimmer}`} />
            <div className={`h-3 w-40 rounded ${shimmer}`} />
          </div>
        ))}
      </div>

      {/* Main Chart Skeleton */}
      <div className="surface-card rounded-xl p-6 border border-[#D6D0C2] space-y-4">
        <div className="flex justify-between">
          <div className={`h-6 w-72 rounded ${shimmer}`} />
          <div className={`h-6 w-48 rounded ${shimmer}`} />
        </div>
        <div className={`h-72 w-full rounded-lg ${shimmer}`} />
      </div>
    </div>
  )
}

export function ErrorState({ onRetry }) {
  return (
    <div
      role="alert"
      className="surface-card grid place-items-center gap-4 rounded-xl border border-[#A4505B]/30 bg-[#FBFAF6] px-6 py-16 text-center shadow-md"
    >
      <div className="grid size-12 place-items-center rounded-full bg-[#A4505B]/10 text-[#A4505B]">
        <AlertTriangle size={24} aria-hidden="true" />
      </div>
      <div>
        <h3 className="display text-[22px] font-semibold text-[#15262B]">
          Unable to Load Forecast Analytics
        </h3>
        <p className="mt-1.5 max-w-md text-[13px] leading-relaxed text-[#5C6A68]">
          The dashboard encountered an error communicating with the API. This may happen if the backend server is starting up or temporarily offline.
        </p>
      </div>
      <button
        type="button"
        onClick={onRetry}
        className="focus-ring btn-press inline-flex items-center gap-2 rounded-lg bg-[#15262B] px-5 py-2.5 text-[13px] font-medium text-white shadow-sm hover:bg-[#1E3D46]"
      >
        <RefreshCw size={14} aria-hidden="true" />
        <span>Retry Connection</span>
      </button>
    </div>
  )
}

export function EmptyState({ message, onReset }) {
  return (
    <div className="surface-card grid place-items-center gap-4 rounded-xl border border-[#D6D0C2] bg-[#FBFAF6] px-6 py-14 text-center shadow-sm">
      <div className="grid size-11 place-items-center rounded-full bg-[#EAE6DA] text-[#5C6A68]">
        <Info size={22} aria-hidden="true" />
      </div>
      <div>
        <h3 className="display text-[20px] font-semibold text-[#15262B]">
          {message || 'No Data Available for Selection'}
        </h3>
        <p className="mt-1 text-[13px] text-[#5C6A68]">
          Try widening the delivery date range or adjusting the decision cutoff.
        </p>
      </div>
      <button
        type="button"
        onClick={onReset}
        className="focus-ring btn-press inline-flex items-center gap-2 rounded-lg border border-[#D6D0C2] bg-white px-4 py-2 text-[13px] font-medium text-[#15262B] shadow-xs hover:bg-[#F1EEE7]"
      >
        <RotateCcw size={14} className="text-[#0F766E]" aria-hidden="true" />
        <span>Reset to Default Range</span>
      </button>
    </div>
  )
}
