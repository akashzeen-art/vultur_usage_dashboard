import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { DailyUsage } from '../types'
import { formatGb, formatMoney } from '../utils'

interface Props {
  days: DailyUsage[]
  selectedDate: string | null
  onSelectDate: (date: string) => void
}

export function DailyUsagePanel({ days, selectedDate, onSelectDate }: Props) {
  const chartData = days.map((d) => ({
    date: d.date.slice(5),
    fullDate: d.date,
    bandwidth: Number(d.gbTotal.toFixed(3)),
    cost: Number(d.estimatedCost.toFixed(2)),
  }))

  const selected = selectedDate ? days.find((d) => d.date === selectedDate) : null

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h2>Daily usage & cost</h2>
          <p className="panel-sub">
            Bandwidth from Vultr per-day metrics · cost estimated from hourly rates (×24)
          </p>
        </div>
      </div>

      <div className="chart-box">
        {chartData.length === 0 ? (
          <p className="empty">No daily data for this range.</p>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 11 }} />
              <YAxis
                yAxisId="bw"
                tick={{ fill: '#64748b', fontSize: 12 }}
                tickFormatter={(v) => `${v} GB`}
              />
              <YAxis
                yAxisId="cost"
                orientation="right"
                tick={{ fill: '#64748b', fontSize: 12 }}
                tickFormatter={(v) => `$${v}`}
              />
              <Tooltip
                labelFormatter={(_, payload) => payload?.[0]?.payload?.fullDate || ''}
                formatter={(value, name) =>
                  name === 'bandwidth'
                    ? [formatGb(Number(value)), 'Bandwidth']
                    : [formatMoney(Number(value)), 'Est. cost']
                }
              />
              <Bar
                yAxisId="bw"
                dataKey="bandwidth"
                fill="#0e7490"
                radius={[4, 4, 0, 0]}
                cursor="pointer"
                onClick={(data) => {
                  const fullDate = (data as { payload?: { fullDate?: string } })?.payload?.fullDate
                  if (fullDate) onSelectDate(fullDate)
                }}
              />
              <Bar
                yAxisId="cost"
                dataKey="cost"
                fill="#94a3b8"
                radius={[4, 4, 0, 0]}
                cursor="pointer"
                onClick={(data) => {
                  const fullDate = (data as { payload?: { fullDate?: string } })?.payload?.fullDate
                  if (fullDate) onSelectDate(fullDate)
                }}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Date (UTC)</th>
              <th>Bandwidth in</th>
              <th>Bandwidth out</th>
              <th>Total</th>
              <th>Est. cost</th>
            </tr>
          </thead>
          <tbody>
            {[...days].reverse().map((day) => (
              <tr
                key={day.date}
                className={selectedDate === day.date ? 'is-selected-row' : undefined}
                onClick={() => onSelectDate(day.date)}
              >
                <td>{day.date}</td>
                <td>{formatGb(day.gbIn)}</td>
                <td>{formatGb(day.gbOut)}</td>
                <td>{formatGb(day.gbTotal)}</td>
                <td className="charge-cell">{formatMoney(day.estimatedCost)}</td>
              </tr>
            ))}
            {days.length === 0 && (
              <tr>
                <td colSpan={5} className="empty">
                  No daily rows yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {selected && (
        <div className="day-detail">
          <h3>Instances on {selected.date}</h3>
          {selected.instances.length === 0 ? (
            <p className="muted">No per-instance bandwidth recorded for this day.</p>
          ) : (
            <ul className="day-instance-list">
              {selected.instances
                .slice()
                .sort((a, b) => b.gbTotal - a.gbTotal)
                .map((inst) => (
                  <li key={inst.id}>
                    <strong>{inst.label || inst.id}</strong>
                    <span>{formatGb(inst.gbTotal)}</span>
                  </li>
                ))}
            </ul>
          )}
        </div>
      )}
    </section>
  )
}
