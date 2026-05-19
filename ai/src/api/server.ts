import express from 'express'
import cors from 'cors'
import { handleBox, handleChat, handleSearch } from './handlers.js'
import { loadCatalog } from './catalog.js'

const PORT = Number(process.env.AI_PORT ?? 3001)

export async function startServer() {
  await loadCatalog()

  const app = express()
  app.use(cors({ origin: true }))
  app.use(express.json({ limit: '256kb' }))

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'yoresel-ai', version: '1.0.0' })
  })

  app.post('/api/v1/ai/box', async (req, res) => {
    try {
      res.json(await handleBox(req.body ?? {}))
    } catch (e) {
      console.error(e)
      res.status(500).json({ error: 'Kutu oluşturulamadı' })
    }
  })

  app.post('/api/v1/ai/search', async (req, res) => {
    try {
      res.json(await handleSearch(req.body ?? {}))
    } catch (e) {
      console.error(e)
      res.status(500).json({ error: 'Arama başarısız' })
    }
  })

  app.post('/api/v1/ai/chat', async (req, res) => {
    try {
      res.json(await handleChat(req.body ?? {}))
    } catch (e) {
      console.error(e)
      res.status(500).json({ error: 'Sohbet yanıtı alınamadı' })
    }
  })

  app.listen(PORT, () => {
    console.log(`[AI API] http://127.0.0.1:${PORT}`)
    console.log(`  POST /api/v1/ai/box | search | chat`)
  })
}

startServer().catch((e) => {
  console.error(e)
  process.exit(1)
})
