import { useEffect, useMemo, useState } from 'react'
import { fetchOverview } from './api'
import { BandwidthPanel } from './components/BandwidthPanel'
import { CostCharts } from './components/CostCharts'
import { DailyUsagePanel } from './components/DailyUsagePanel'
import { DateFilter } from './components/DateFilter'
import { InstanceTable } from './components/InstanceTable'
import { PendingCharges } from './components/PendingCharges'
import { SummaryCards } from './components/SummaryCards'
import { filterDaily, resolveRange, sumDaily, utcToday } from './dateFilter'
import type { DashboardOverview, DateFilterMode } from './types'
import { formatDate } from './utils'

export default function App() {
  const [data, setData] = useState<DashboardOverview | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null)
  const [mode, setMode] = useState<DateFilterMode>('7d')
  const [customDate, setCustomDate] = useState(utcToday())
  const [selectedDate, setSelectedDate] = useState<string | null>(null)

  async function load() {
    setLoading(true)
    setError(null)
    try {
      const overview = await fetchOverview()
      setData(overview)
      setUpdatedAt(new Date())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [])

  const filteredDays = useMemo(
    () => (data ? filterDaily(data.daily || [], mode, customDate) : []),
    [data, mode, customDate],
  )

  const range = useMemo(
    () => resolveRange(mode, customDate, data?.daily || []),
    [mode, customDate, data],
  )

  const totals = useMemo(() => sumDaily(filteredDays), [filteredDays])

  useEffect(() => {
    if (mode === 'today' || mode === 'custom') {
      setSelectedDate(mode === 'custom' ? customDate : utcToday())
    } else if (filteredDays.length) {
      setSelectedDate(filteredDays[filteredDays.length - 1].date)
    }
  }, [mode, customDate, filteredDays])

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true" />
          <div>
            <p className="brand-kicker">Vultr</p>
            <h1>Usage & Cost Dashboard</h1>
          </div>
        </div>
        <div className="topbar-actions">
          {updatedAt && (
            <span className="updated">Updated {formatDate(updatedAt.toISOString())}</span>
          )}
          <button type="button" className="btn" onClick={() => void load()} disabled={loading}>
            {loading ? 'Refreshing…' : 'Refresh'}
          </button>
        </div>
      </header>

      <main className="main">
        {error && (
          <div className="error-banner" role="alert">
            <strong>Could not load Vultr data.</strong>
            <p>{error}</p>
            <p className="muted">
              Local: set <code>VULTR_API_KEY</code> in <code>.env</code> and run{' '}
              <code>npm run dev</code>. Vercel: Project Settings → Environment Variables →{' '}
              <code>VULTR_API_KEY</code>, then redeploy. Also enable{' '}
              <strong>Any IPv4</strong> in Vultr API Access ACL.
            </p>
          </div>
        )}

        {loading && !data && <p className="loading">Loading instances and billing…</p>}

        {data && (
          <>
            <DateFilter
              mode={mode}
              customDate={customDate}
              onModeChange={setMode}
              onCustomDateChange={(date) => {
                setCustomDate(date)
                setMode('custom')
              }}
              rangeLabel={
                range.start === range.end ? range.start : `${range.start} → ${range.end}`
              }
            />

            <SummaryCards
              instances={data.instances}
              pendingChargesTotal={data.account.pending_charges}
              filteredCost={totals.estimatedCost}
              filteredBandwidthGb={totals.gbTotal}
              rangeLabel={range.label}
              dailyRate={data.dailyCostEstimate}
            />

            <DailyUsagePanel
              days={filteredDays}
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
            />

            <CostCharts instances={data.instances} pendingCharges={data.pendingCharges} />
            <InstanceTable instances={data.instances} />
            <BandwidthPanel bandwidth={data.bandwidth} />
            <PendingCharges charges={data.pendingCharges} />
          </>
        )}
      </main>
    </div>
  )
}
