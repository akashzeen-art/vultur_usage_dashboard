import dns from 'node:dns'
import https from 'node:https'

try {
  dns.setDefaultResultOrder('ipv4first')
} catch {
  // ignore on runtimes that disallow this
}

const VULTR_API = 'https://api.vultr.com/v2'
const ipv4Agent = new https.Agent({ family: 4, keepAlive: true })

function vultrFetch(path, query = {}, apiKey = process.env.VULTR_API_KEY) {
  if (!apiKey) {
    const err = new Error(
      'VULTR_API_KEY is not set. Add it in Vercel → Settings → Environment Variables (or local .env).',
    )
    err.status = 500
    return Promise.reject(err)
  }

  const url = new URL(`${VULTR_API}${path}`)
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null) {
      url.searchParams.set(key, String(value))
    }
  }

  return new Promise((resolve, reject) => {
    const req = https.request(
      url,
      {
        method: 'GET',
        agent: ipv4Agent,
        headers: {
          Authorization: `Bearer ${apiKey}`,
          Accept: 'application/json',
        },
      },
      (res) => {
        let body = ''
        res.setEncoding('utf8')
        res.on('data', (chunk) => {
          body += chunk
        })
        res.on('end', () => {
          if (res.statusCode && res.statusCode >= 400) {
            const err = new Error(body || `Vultr API error (${res.statusCode})`)
            err.status = res.statusCode
            reject(err)
            return
          }
          try {
            resolve(JSON.parse(body || '{}'))
          } catch (parseErr) {
            reject(parseErr)
          }
        })
      },
    )
    req.on('error', reject)
    req.end()
  })
}

function utcDateKey(date = new Date()) {
  return date.toISOString().slice(0, 10)
}

function addDays(dateKey, delta) {
  const d = new Date(`${dateKey}T00:00:00.000Z`)
  d.setUTCDate(d.getUTCDate() + delta)
  return utcDateKey(d)
}

function bytesToGb(bytes) {
  return Number(bytes || 0) / 1024 ** 3
}

export async function buildOverview(daysInput = 30) {
  const days = Math.min(180, Math.max(1, Number(daysInput) || 30))

  const [account, instancesPayload, pendingChargesPayload, bandwidth] = await Promise.all([
    vultrFetch('/account'),
    vultrFetch('/instances', { per_page: 100, show_pending_charges: true }),
    vultrFetch('/billing/pending-charges'),
    vultrFetch('/account/bandwidth'),
  ])

  const instances = instancesPayload.instances || []
  const pendingCharges = pendingChargesPayload.pending_charges || []

  const hourlyRate = pendingCharges.reduce((sum, c) => sum + (Number(c.unit_price) || 0), 0)
  const dailyCostEstimate = hourlyRate * 24

  const bandwidthResults = await Promise.all(
    instances.map(async (instance) => {
      try {
        const data = await vultrFetch(`/instances/${instance.id}/bandwidth`, {
          date_range: days,
        })
        return { id: instance.id, label: instance.label, bandwidth: data.bandwidth || {} }
      } catch {
        return { id: instance.id, label: instance.label, bandwidth: {} }
      }
    }),
  )

  const today = utcDateKey()
  const start = addDays(today, -(days - 1))
  const dailyMap = {}

  for (let cursor = start; cursor <= today; cursor = addDays(cursor, 1)) {
    dailyMap[cursor] = {
      date: cursor,
      gbIn: 0,
      gbOut: 0,
      gbTotal: 0,
      estimatedCost: dailyCostEstimate,
      instances: [],
    }
  }

  for (const entry of bandwidthResults) {
    for (const [date, stats] of Object.entries(entry.bandwidth)) {
      if (!dailyMap[date]) continue
      const gbIn = bytesToGb(stats.incoming_bytes)
      const gbOut = bytesToGb(stats.outgoing_bytes)
      dailyMap[date].gbIn += gbIn
      dailyMap[date].gbOut += gbOut
      dailyMap[date].gbTotal += gbIn + gbOut
      dailyMap[date].instances.push({
        id: entry.id,
        label: entry.label,
        gbIn,
        gbOut,
        gbTotal: gbIn + gbOut,
      })
    }
  }

  const daily = Object.values(dailyMap).sort((a, b) => a.date.localeCompare(b.date))

  return {
    account: account.account,
    instances,
    pendingCharges,
    bandwidth: bandwidth.bandwidth,
    daily,
    dailyCostEstimate,
    range: { start, end: today, days },
    meta: instancesPayload.meta,
  }
}

export { vultrFetch }
