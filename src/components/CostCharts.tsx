import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { PendingCharge, VultrInstance } from '../types'
import { formatMoney, regionLabel } from '../utils'

const CHART_COLORS = [
  '#0e7490',
  '#155e75',
  '#0891b2',
  '#0f766e',
  '#0369a1',
  '#1d4ed8',
  '#334155',
  '#475569',
  '#64748b',
]

interface Props {
  instances: VultrInstance[]
  pendingCharges: PendingCharge[]
}

export function CostCharts({ instances, pendingCharges }: Props) {
  const byRegion = Object.values(
    instances.reduce<Record<string, { region: string; charges: number; count: number }>>(
      (acc, i) => {
        const key = i.region
        if (!acc[key]) {
          acc[key] = { region: regionLabel(key), charges: 0, count: 0 }
        }
        acc[key].charges += i.pending_charges || 0
        acc[key].count += 1
        return acc
      },
      {},
    ),
  ).sort((a, b) => b.charges - a.charges)

  const byProduct = Object.values(
    pendingCharges.reduce<Record<string, { name: string; value: number }>>((acc, c) => {
      const name = c.product || 'Other'
      if (!acc[name]) acc[name] = { name, value: 0 }
      acc[name].value += c.total || 0
      return acc
    }, {}),
  ).sort((a, b) => b.value - a.value)

  return (
    <div className="charts-grid">
      <section className="panel">
        <div className="panel-header">
          <div>
            <h2>Cost by region</h2>
            <p className="panel-sub">Pending instance charges grouped by location</p>
          </div>
        </div>
        <div className="chart-box">
          {byRegion.length === 0 ? (
            <p className="empty">No regional cost data yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={byRegion} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="region" tick={{ fill: '#64748b', fontSize: 12 }} />
                <YAxis
                  tick={{ fill: '#64748b', fontSize: 12 }}
                  tickFormatter={(v) => `$${v}`}
                />
                <Tooltip
                  formatter={(value) => formatMoney(Number(value))}
                  contentStyle={{
                    borderRadius: 8,
                    border: '1px solid #e2e8f0',
                    boxShadow: 'none',
                  }}
                />
                <Bar dataKey="charges" radius={[6, 6, 0, 0]} fill="#0e7490" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </section>

      <section className="panel">
        <div className="panel-header">
          <div>
            <h2>Charges by product</h2>
            <p className="panel-sub">From Vultr pending billing line items</p>
          </div>
        </div>
        <div className="chart-box chart-box-split">
          {byProduct.length === 0 ? (
            <p className="empty">No pending charge line items.</p>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={byProduct}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={58}
                    outerRadius={88}
                    paddingAngle={2}
                  >
                    {byProduct.map((_, idx) => (
                      <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatMoney(Number(value))} />
                </PieChart>
              </ResponsiveContainer>
              <ul className="legend-list">
                {byProduct.map((item, idx) => (
                  <li key={item.name}>
                    <span
                      className="legend-swatch"
                      style={{ background: CHART_COLORS[idx % CHART_COLORS.length] }}
                    />
                    <span className="legend-name">{item.name}</span>
                    <strong>{formatMoney(item.value)}</strong>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </section>
    </div>
  )
}
