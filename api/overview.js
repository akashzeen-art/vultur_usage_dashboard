import { buildOverview } from '../server/vultrOverview.js'

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const days = req.query?.days
    const data = await buildOverview(days)
    res.status(200).json(data)
  } catch (err) {
    const status = err.status || 500
    res.status(status).json({ error: err.message || 'Failed to load overview' })
  }
}
