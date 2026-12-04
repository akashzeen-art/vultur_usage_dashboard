import type { AccountBandwidth } from '../types'
import { formatGb, formatMoney } from '../utils'

interface Props {
  bandwidth: AccountBandwidth
}

export function BandwidthPanel({ bandwidth }: Props) {
  const periods = [
    { key: 'current_month_to_date', label: 'Current month to date', data: bandwidth.current_month_to_date },
    { key: 'current_month_projected', label: 'Projected month end', data: bandwidth.current_month_projected },
    { key: 'previous_month', label: 'Previous month', data: bandwidth.previous_month },
  ] as const

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h2>Bandwidth usage</h2>
          <p className="panel-sub">Account-level transfer and overage estimates</p>
        </div>
      </div>
      <div className="bw-grid">
        {periods.map(({ key, label, data }) => {
          if (!data) return null
          const used = (data.gb_in || 0) + (data.gb_out || 0)
          return (
            <article key={key} className="bw-card">
              <h3>{label}</h3>
              <dl>
                <div>
                  <dt>Inbound</dt>
                  <dd>{formatGb(data.gb_in || 0)}</dd>
                </div>
                <div>
                  <dt>Outbound</dt>
                  <dd>{formatGb(data.gb_out || 0)}</dd>
                </div>
                <div>
                  <dt>Total used</dt>
                  <dd>{formatGb(used)}</dd>
                </div>
                <div>
                  <dt>Overage</dt>
                  <dd>
                    {formatGb(data.overage || 0)} · {formatMoney(data.overage_cost || 0)}
                  </dd>
                </div>
                <div>
                  <dt>Instance hours</dt>
                  <dd>{data.total_instance_hours?.toLocaleString() ?? '—'}</dd>
                </div>
              </dl>
            </article>
          )
        })}
      </div>
    </section>
  )
}
