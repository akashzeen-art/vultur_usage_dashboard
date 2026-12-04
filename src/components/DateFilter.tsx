import type { DateFilterMode } from '../types'

interface Props {
  mode: DateFilterMode
  customDate: string
  onModeChange: (mode: DateFilterMode) => void
  onCustomDateChange: (date: string) => void
  rangeLabel: string
}

const OPTIONS: { id: DateFilterMode; label: string }[] = [
  { id: 'today', label: 'Today' },
  { id: '7d', label: '7 days' },
  { id: '30d', label: '30 days' },
  { id: 'month', label: 'This month' },
  { id: 'custom', label: 'Pick a day' },
]

export function DateFilter({
  mode,
  customDate,
  onModeChange,
  onCustomDateChange,
  rangeLabel,
}: Props) {
  return (
    <section className="filter-bar" aria-label="Date filter">
      <div className="filter-left">
        <span className="filter-title">Daily view</span>
        <div className="filter-pills" role="group" aria-label="Preset ranges">
          {OPTIONS.map((option) => (
            <button
              key={option.id}
              type="button"
              className={`filter-pill${mode === option.id ? ' is-active' : ''}`}
              onClick={() => onModeChange(option.id)}
            >
              {option.label}
            </button>
          ))}
        </div>
        {mode === 'custom' && (
          <input
            className="date-input"
            type="date"
            value={customDate}
            max={new Date().toISOString().slice(0, 10)}
            onChange={(e) => onCustomDateChange(e.target.value)}
          />
        )}
      </div>
      <p className="filter-range">Showing: {rangeLabel}</p>
    </section>
  )
}
