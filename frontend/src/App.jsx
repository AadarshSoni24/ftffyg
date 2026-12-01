// frontend/src/App.jsx
import { useCallback, useEffect, useState } from 'react'
import { fetchDashboard } from './api.js'
import Header from './components/Header.jsx'
import Hero from './components/Hero.jsx'
import Controls, { MIN_DELIVERY, MAX_DELIVERY } from './components/Controls.jsx'
import Metrics from './components/Metrics.jsx'
import MainChart from './components/MainChart.jsx'
import { ErrorHistogram, HorizonChart } from './components/SupportCharts.jsx'
import Footer from './components/Footer.jsx'
import { EmptyState, ErrorState, Skeleton } from './components/States.jsx'
import { isoShort } from './lib/format.js'

const DEFAULTS = {
  from: '2026-01-02',
  to: '2026-02-01',
  focus: '2026-01-14',
  mode: 'dayahead',
  cutoff: 9,
  horizon: 24,
}

export default function App() {
  const [params, setParams] = useState(DEFAULTS)
  const [view, setView] = useState(null)
  const [status, setStatus] = useState('loading')
  const [retryTick, setRetryTick] = useState(0)
  const [liveAnnouncement, setLiveAnnouncement] = useState('')

  const set = useCallback((patch) => {
    setParams((p) => {
      const n = { ...p, ...patch }
      if (n.from > n.to) n.to = n.from
      if (patch.focus && (n.focus < n.from || n.focus > n.to)) {
        // Choosing a focus day outside the current range expands range to full 31-day scope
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

  // Sync document title with active analysis state
  useEffect(() => {
    const focusStr = isoShort(params.focus)
    const modeStr = params.mode === 'dayahead' ? `D−1 cutoff ${params.cutoff}:00 UTC` : `${params.horizon}h ahead`
    document.title = `UK Wind Forecast Monitor · ${focusStr} (${modeStr})`
  }, [params.focus, params.mode, params.cutoff, params.horizon])

  useEffect(() => {
    let live = true
    setStatus((s) => (s === 'ready' || s === 'refreshing' ? 'refreshing' : 'loading'))
    fetchDashboard(params, { retry: retryTick > 0 })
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
      ? `Day-ahead · cutoff ${String(params.cutoff).padStart(2, '0')}:00 UTC on D−1`
      : `Fixed horizon · ${params.horizon} h ahead`
  const scopeLabel = params.from === params.to ? 'Focus day' : 'Analysis range'

  const noForecast = view?.coverage && view.coverage.noForecast === view.coverage.total

  return (
    <div className="min-h-screen w-full bg-[#F1EEE7] text-[#15262B]">
      {/* Accessible skip link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:bg-[#15262B] focus:px-4 focus:py-2.5 focus:font-medium focus:text-[#FBFAF6] focus:shadow-xl focus:outline-none focus:ring-2 focus:ring-[#0F5F58]"
      >
        Skip to main content
      </a>

      {/* Screen reader polite announcement live region */}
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
        />
      )}

      {/* Standalone header only when loading initial skeleton or in error state */}
      {(status === 'error' || !view) && (
        <div className="w-full border-b border-[#D6D0C2] bg-[#FBFAF6] px-5 py-5 sm:px-8 lg:px-10">
          <Header variant="standalone" />
        </div>
      )}

      {/* Edge-to-edge full-width analytics bands (zero outer side gap, cards attach corner-to-corner) */}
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
                  <div id="forecast-chart" className="scroll-mt-4">
                    <MainChart view={view} params={params} chip={chip} onFocus={(focus) => set({ focus })} />
                  </div>
                  <section
                    aria-label="Supporting error diagnostics"
                    className="grid w-full grid-cols-[minmax(0,1fr)] border-y border-[#D6D0C2] bg-[#FBFAF6] lg:grid-cols-2 lg:divide-x lg:divide-[#D6D0C2] max-lg:divide-y max-lg:divide-[#D6D0C2]"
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
