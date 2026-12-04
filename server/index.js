import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { buildOverview, vultrFetch } from './vultrOverview.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 3001

app.use(cors())
app.use(express.json())

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, hasApiKey: Boolean(process.env.VULTR_API_KEY) })
})

app.get('/api/overview', async (req, res) => {
  try {
    const data = await buildOverview(req.query.days)
    res.json(data)
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message })
  }
})

app.get('/api/instances/:id/bandwidth', async (req, res) => {
  try {
    const data = await vultrFetch(`/instances/${req.params.id}/bandwidth`, {
      date_range: req.query.date_range || 30,
    })
    res.json(data)
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message })
  }
})

app.listen(PORT, () => {
  console.log(`Vultr dashboard API listening on http://localhost:${PORT}`)
  if (!process.env.VULTR_API_KEY) {
    console.warn('Warning: VULTR_API_KEY is missing. Create a .env file from .env.example')
  }
})
