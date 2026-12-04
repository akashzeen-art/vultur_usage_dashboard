import type { DashboardOverview } from './types'

export async function fetchOverview(): Promise<DashboardOverview> {
  const res = await fetch('/api/overview?days=30')
  const data = await res.json()
  if (!res.ok) {
    throw new Error(data.error || 'Failed to load dashboard data')
  }
  return data
}
