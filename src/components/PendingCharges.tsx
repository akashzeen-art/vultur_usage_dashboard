import type { PendingCharge } from '../types'
import { formatDate, formatMoney } from '../utils'

interface Props {
  charges: PendingCharge[]
}

export function PendingCharges({ charges }: Props) {
  const total = charges.reduce((sum, c) => sum + (c.total || 0), 0)

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h2>Pending charge details</h2>
          <p className="panel-sub">
            {charges.length} line items · total {formatMoney(total)}
          </p>
        </div>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Description</th>
              <th>Product</th>
              <th>Period</th>
              <th>Units</th>
              <th>Unit price</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {charges.map((charge, idx) => (
              <tr key={`${charge.description}-${idx}`}>
                <td>{charge.description}</td>
                <td>{charge.product}</td>
                <td>
                  <div>{formatDate(charge.start_date)}</div>
                  <div className="muted">to {formatDate(charge.end_date)}</div>
                </td>
                <td>
                  {charge.units} {charge.unit_type}
                </td>
                <td>{formatMoney(charge.unit_price)}</td>
                <td className="charge-cell">{formatMoney(charge.total)}</td>
              </tr>
            ))}
            {charges.length === 0 && (
              <tr>
                <td colSpan={6} className="empty">
                  No pending charges returned by the API.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}
