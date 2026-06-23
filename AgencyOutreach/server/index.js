import 'dotenv/config'
import express from 'express'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const app = express()
const PORT = process.env.PORT || 3001

app.use(express.json({ limit: '5mb' }))

app.get('/api/config', (_req, res) => {
  res.json({
    hasAnthropic: Boolean(process.env.ANTHROPIC_API_KEY),
    hasApollo: Boolean(process.env.APOLLO_API_KEY),
    hasGraph: Boolean(process.env.MS_GRAPH_TOKEN),
    senderEmail: process.env.MS_SENDER_EMAIL || '',
    senderName: process.env.MS_SENDER_NAME || '',
  })
})

app.post('/api/anthropic/messages', async (req, res) => {
  const key = process.env.ANTHROPIC_API_KEY
  if (!key) {
    return res.status(500).json({ error: { message: 'ANTHROPIC_API_KEY not set in .env' } })
  }
  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': key,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify(req.body),
    })
    const data = await response.json()
    res.status(response.status).json(data)
  } catch (e) {
    res.status(500).json({ error: { message: e.message } })
  }
})

app.post('/api/apollo/search', async (req, res) => {
  const key = process.env.APOLLO_API_KEY
  if (!key) {
    return res.status(500).json({ error: { message: 'APOLLO_API_KEY not set in .env' } })
  }
  try {
    const response = await fetch('https://api.apollo.io/v1/mixed_people/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-cache' },
      body: JSON.stringify({ ...req.body, api_key: key }),
    })
    const data = await response.json()
    res.status(response.status).json(data)
  } catch (e) {
    res.status(500).json({ error: { message: e.message } })
  }
})

app.post('/api/graph/send-mail', async (req, res) => {
  const token = process.env.MS_GRAPH_TOKEN
  if (!token) {
    return res.status(500).json({ error: { message: 'MS_GRAPH_TOKEN not set in .env' } })
  }
  try {
    const response = await fetch('https://graph.microsoft.com/v1.0/me/sendMail', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(req.body),
    })
    if (response.status === 202 || response.ok) {
      return res.status(202).json({ ok: true })
    }
    const data = await response.json().catch(() => ({}))
    res.status(response.status).json(data)
  } catch (e) {
    res.status(500).json({ error: { message: e.message } })
  }
})

if (process.env.NODE_ENV === 'production') {
  const dist = path.join(__dirname, '../dist')
  app.use(express.static(dist))
  app.get('*', (_req, res) => {
    res.sendFile(path.join(dist, 'index.html'))
  })
}

app.listen(PORT, () => {
  console.log(`API server http://localhost:${PORT}`)
})
