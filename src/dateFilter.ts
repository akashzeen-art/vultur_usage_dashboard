import type { DailyUsage, DateFilterMode } from './types'

export function utcToday(): string {
  return new Date().toISOString().slice(0, 10)
}

export function monthStartUtc(today = utcToday()): string {
  return `${today.slice(0, 7)}-01`
}

export function resolveRange(
  mode: DateFilterMode,
  customDate: string,
  available: DailyUsage[],
): { start: string; end: string; label: string } {
  const today = utcToday()
  const earliest = available[0]?.date || today

  if (mode === 'today') {
    return { start: today, end: today, label: 'Today' }
  }

  if (mode === 'custom') {
    const day = customDate || today
    return { start: day, end: day, label: day }
  }

  if (mode === '7d') {
    const startDate = new Date(`${today}T00:00:00.000Z`)
    startDate.setUTCDate(startDate.getUTCDate() - 6)
    const start = startDate.toISOString().slice(0, 10)
    return {
      start: start < earliest ? earliest : start,
      end: today,
      label: 'Last 7 days',
    }
  }

  if (mode === 'month') {
    const start = monthStartUtc(today)
    return {
      start: start < earliest ? earliest : start,
      end: today,
      label: 'This month',
    }
  }

  return {
    start: earliest,
    end: today,
    label: 'Last 30 days',
  }
}

export function filterDaily(
  daily: DailyUsage[],
  mode: DateFilterMode,
  customDate: string,
): DailyUsage[] {
  const { start, end } = resolveRange(mode, customDate, daily)
  return daily.filter((d) => d.date >= start && d.date <= end)
}

export function sumDaily(days: DailyUsage[]) {
  return days.reduce(
    (acc, day) => {
      acc.gbIn += day.gbIn
      acc.gbOut += day.gbOut
      acc.gbTotal += day.gbTotal
      acc.estimatedCost += day.estimatedCost
      return acc
    },
    { gbIn: 0, gbOut: 0, gbTotal: 0, estimatedCost: 0 },
  )
}
