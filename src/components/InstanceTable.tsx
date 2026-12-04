import { useMemo, useState } from 'react'
import type { VultrInstance } from '../types'
import { formatDate, formatMoney, ramLabel, regionLabel } from '../utils'

interface Props {
  instances: VultrInstance[]
}

type SortKey = 'label' | 'region' | 'pending_charges' | 'date_created' | 'power_status'

export function InstanceTable({ instances }: Props) {
  const [query, setQuery] = useState('')
  const [sortKey, setSortKey] = useState<SortKey>('pending_charges')
  const [sortAsc, setSortAsc] = useState(false)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = instances.filter((i) => {
      if (!q) return true
      return (
        i.label?.toLowerCase().includes(q) ||
        i.id.toLowerCase().includes(q) ||
        i.main_ip?.includes(q) ||
        i.region?.toLowerCase().includes(q) ||
        regionLabel(i.region).toLowerCase().includes(q)
      )
    })

    list.sort((a, b) => {
      const av = a[sortKey] ?? ''
      const bv = b[sortKey] ?? ''
      if (typeof av === 'number' && typeof bv === 'number') {
        return sortAsc ? av - bv : bv - av
      }
      return sortAsc
        ? String(av).localeCompare(String(bv))
        : String(bv).localeCompare(String(av))
    })

    return list
  }, [instances, query, sortKey, sortAsc])

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortAsc((v) => !v)
    } else {
      setSortKey(key)
      setSortAsc(key === 'label' || key === 'region')
    }
  }

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h2>Instances</h2>
          <p className="panel-sub">
            {filtered.length} of {instances.length} shown · charges are month-to-date
          </p>
        </div>
        <input
          className="search-input"
          type="search"
          placeholder="Search name, IP, region…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>
                <button type="button" className="th-btn" onClick={() => toggleSort('label')}>
                  Name / UUID
                </button>
              </th>
              <th>
                <button type="button" className="th-btn" onClick={() => toggleSort('region')}>
                  Location
                </button>
              </th>
              <th>Image</th>
              <th>IP</th>
              <th>Plan</th>
              <th>
                <button type="button" className="th-btn" onClick={() => toggleSort('date_created')}>
                  Created
                </button>
              </th>
              <th>
                <button type="button" className="th-btn" onClick={() => toggleSort('power_status')}>
                  Status
                </button>
              </th>
              <th>
                <button
                  type="button"
                  className="th-btn"
                  onClick={() => toggleSort('pending_charges')}
                >
                  Charges
                </button>
              </th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((instance) => (
              <tr key={instance.id}>
                <td>
                  <div className="name-cell">
                    <strong>{instance.label || instance.hostname || 'Untitled'}</strong>
                    <span className="muted mono">{instance.id}</span>
                  </div>
                </td>
                <td>
                  <span className="region-code">{instance.region.toUpperCase()}</span>
                  <div className="muted">{regionLabel(instance.region)}</div>
                </td>
                <td>{instance.os}</td>
                <td className="mono">{instance.main_ip || '—'}</td>
                <td>
                  <div>{instance.plan}</div>
                  <div className="muted">
                    {instance.vcpu_count} vCPU · {ramLabel(instance.ram)} · {instance.disk} GB
                  </div>
                </td>
                <td>{formatDate(instance.date_created)}</td>
                <td>
                  <span className={`status status-${instance.power_status}`}>
                    {instance.power_status}
                  </span>
                </td>
                <td className="charge-cell">{formatMoney(instance.pending_charges)}</td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={8} className="empty">
                  No instances match your search.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}
