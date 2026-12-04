import type { VultrInstance } from '../types'
import { formatGb, formatMoney } from '../utils'

interface Props {
  instances: VultrInstance[]
  pendingChargesTotal: number
  filteredCost: number
  filteredBandwidthGb: number
  rangeLabel: string
  dailyRate: number
}

export function SummaryCards({
  instances,
  pendingChargesTotal,
  filteredCost,
  filteredBandwidthGb,
  rangeLabel,
  dailyRate,
}: Props) {
  const running = instances.filter((i) => i.power_status === 'running').length

  const cards = [
    {
      label: 'Charges this month',
      value: formatMoney(pendingChargesTotal),
      hint: 'Account pending total',
    },
    {
      label: `Cost · ${rangeLabel}`,
      value: formatMoney(filteredCost),
      hint: `Est. ${formatMoney(dailyRate)} / day`,
    },
    {
      label: 'Running instances',
      value: String(running),
      hint: `${instances.length} total`,
    },
    {
      label: `Bandwidth · ${rangeLabel}`,
      value: formatGb(filteredBandwidthGb),
      hint: 'Sum of daily transfer',
    },
  ]

  return (
    <section className="summary-grid" aria-label="Cost summary">
      {cards.map((card) => (
        <article key={card.label} className="summary-card">
          <p className="summary-label">{card.label}</p>
          <p className="summary-value">{card.value}</p>
          <p className="summary-hint">{card.hint}</p>
        </article>
      ))}
    </section>
  )
}
