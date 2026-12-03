// frontend/src/App.tsx
import { useCallback, useEffect, useState } from 'react'
import { fetchDashboard } from './api.ts'
import type { DashboardParams, DashboardView } from './types/dashboard.ts'
import Header from './components/Header.tsx'
import Hero from './components/Hero.tsx'
import Controls, { MIN_DELIVERY, MAX_DELIVERY } from './components/Controls.tsx'
import HighlightsDeck from './components/HighlightsDeck.tsx'
import Metrics from './components/Metrics.tsx'
import MainChart from './components/MainChart.tsx'
import { ErrorHistogram, HorizonChart } from './components/SupportCharts.tsx'
import Footer from './components/Footer.tsx'
import { EmptyState, ErrorState, Skeleton } from './components/States.tsx'
import type { ThemeMode } from './components/ThemeToggle.tsx'
import { isoShort } from './lib/format.ts'

const DEFAULTS: DashboardParams = {
  from: '2026-01-02',
  to: '2026-02-01',
  focus: '2026-01-14',
  mode: 'dayahead',
  cutoff: 9,
  horizon: 24,
}

function getInitialTheme(): ThemeMode {
  if (typeof document !== 'undefined') {
    const attr = document.documentElement.getAttribute('data-theme')
    if (attr === 'dark' || attr === 'light') return attr
  }
  return 'light'
}

export default function App() {
  const [params, setParams] = useState<DashboardParams>(DEFAULTS)
  const [view, setView] = useState<DashboardView | null>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'refreshing' | 'error'>('loading')
  const [retryTick, setRetryTick] = useState(0)
  const [liveAnnouncement, setLiveAnnouncement] = useState('')
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme)

  // Astryx cascade theme toggle with 1-frame transition suppression
  const handleToggleTheme = useCallback((next: ThemeMode) => {
    const root = document.documentElement
    root.classList.add('theme-switching')
    root.setAttribute('data-theme', next)
    try {
      localStorage.setItem('uk-wind-theme', next)
    } catch {
      // Ignore storage quota / private mode failures
    }
    setTheme(next)
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        root.classList.remove('theme-switching')
      })
    })
  }, [])

  const set = useCallback((patch: Partial<DashboardParams>) => {
    setParams((p) => {
      const n = { ...p, ...patch }
      if (n.from > n.to) n.to = n.from
      if (patch.focus && (n.focus < n.from || n.focus > n.to)) {
        n.from = MIN_DELIVERY
        n.to = MAX_DELIVERY
      } else if (n.focus < n.from) n.focus = n.from
      else if (n.focus > n.to) n.focus = n.to
      return n
    })

    if (patch.focus) {
      setLiveAnnouncement(`Focus day updated to ${isoShort(patch.focus)} 2026.`)
    } else if (patch.from || patch.to) {
      setLiveAnnouncement('Date range updated.')
    } else if (patch.mode || patch.cutoff !== undefined || patch.horizon !== undefined) {
      setLiveAnnouncement('Forecast parameters updated.')
    }
  }, [])

  useEffect(() => {
    const focusStr = isoShort(params.focus)
    const modeStr = params.mode === 'dayahead' ? `D−1 cutoff ${params.cutoff}:00 UTC` : `${params.horizon}h ahead`
    document.title = `UK Wind Forecast Monitor, ${focusStr} (${modeStr})`
  }, [params.focus, params.mode, params.cutoff, params.horizon])

  useEffect(() => {
    let live = true
    setStatus((s) => (s === 'ready' || s === 'refreshing' ? 'refreshing' : 'loading'))
    fetchDashboard(params)
      .then((v) => {
        if (live) {
          setView(v)
          setStatus('ready')
        }
      })
      .catch((err) => {
        console.error('Failed to fetch dashboard:', err)
        if (live) setStatus('error')
      })
    return () => {
      live = false
    }
  }, [params, retryTick])

  const reset = () => {
    setParams(DEFAULTS)
    setLiveAnnouncement('Controls reset to default values.')
  }

  const chip =
    params.mode === 'dayahead'
      ? `Day-ahead, cutoff ${String(params.cutoff).padStart(2, '0')}:00 UTC on D−1`
      : `Fixed horizon, ${params.horizon} h ahead`
  const scopeLabel = params.from === params.to ? 'Focus day' : 'Analysis range'

  const noForecast = view?.coverage && view.coverage.noForecast === view.coverage.total

  return (
    <div className="min-h-screen w-full bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:bg-[var(--btn-solid-bg)] focus:px-4 focus:py-2.5 focus:font-medium focus:text-[var(--btn-solid-fg)] focus:shadow-xl focus:outline-none focus:ring-2 focus:ring-[var(--accent-solid)]"
      >
        Skip to main content
      </a>

      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </div>

      {/* Full-screen 100dvh Hero with integrated top Header */}
      {status !== 'error' && view && (
        <Hero
          view={view}
          params={params}
          onFocus={(focus) => set({ focus })}
          modeLabel={params.mode === 'dayahead' ? 'Day-ahead' : `${params.horizon} h ahead`}
          theme={theme}
          onToggleTheme={handleToggleTheme}
        />
      )}

      {(status === 'error' || !view) && (
        <div className="w-full border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-4 sm:px-8 sm:py-5 lg:px-10">
          <Header variant="standalone" theme={theme} onToggleTheme={handleToggleTheme} />
        </div>
      )}

      <div className="flex w-full flex-col gap-10 lg:gap-12">
        <main id="main-content" tabIndex={-1} className="w-full outline-none">
          {status === 'error' ? (
            <ErrorState
              onRetry={() => {
                setStatus('loading')
                setRetryTick((t) => t + 1)
              }}
            />
          ) : !view ? (
            <Skeleton />
          ) : (
            <div
              className={`grid w-full grid-cols-[minmax(0,1fr)] gap-10 lg:gap-12 transition-opacity duration-200 ${
                status === 'refreshing' ? 'opacity-80' : 'opacity-100'
              }`}
              aria-busy={status === 'refreshing'}
            >
              <div id="analysis-controls" className="scroll-mt-0">
                <Controls params={params} set={set} reset={reset} />
              </div>

              {view.empty ? (
                <EmptyState message="No data for the selected range" onReset={reset} />
              ) : noForecast ? (
                <EmptyState message="No forecasts available before this cutoff" onReset={reset} />
              ) : (
                <>
                  {view.stats && <Metrics view={view} params={params} scopeLabel={scopeLabel} />}
                  <HighlightsDeck
                    daily={view.daily}
                    focusDate={params.focus}
                    onFocus={(focus) => set({ focus })}
                  />
                  <div id="forecast-chart" className="scroll-mt-4">
                    <MainChart view={view} params={params} chip={chip} onFocus={(focus) => set({ focus })} />
                  </div>
                  <section
                    aria-label="Supporting error diagnostics"
                    className="grid w-full grid-cols-[minmax(0,1fr)] border-y border-[var(--border-subtle)] bg-[var(--bg-surface)] lg:grid-cols-2 lg:divide-x lg:divide-[var(--border-subtle)] max-lg:divide-y max-lg:divide-[var(--border-subtle)]"
                  >
                    <HorizonChart view={view} params={params} />
                    <ErrorHistogram view={view} />
                  </section>
                </>
              )}
            </div>
          )}
        </main>
        <Footer />
      </div>
    </div>
  )
}
