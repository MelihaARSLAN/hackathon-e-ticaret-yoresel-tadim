import type { Request, Response, NextFunction } from 'express'
import { chatBodySchema } from '../validation/schemas.js'
import { runChatStream } from '../services/chat.service.js'
function writeSse(res: Response, event: string, data: unknown) {
  res.write(`event: ${event}\n`)
  res.write(`data: ${JSON.stringify(data)}\n\n`)
}

export async function postChat(req: Request, res: Response, next: NextFunction) {
  try {
    const body = chatBodySchema.parse(req.body)

    if (body.stream === false) {
      const chunks: string[] = []
      const result = await runChatStream({
        message: body.message,
        sessionId: body.sessionId,
        onChunk: (t) => chunks.push(t),
      })
      return res.json({
        answer: result.fullText,
        sessionId: result.sessionId,
        sources: result.sources,
      })
    }

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8')
    res.setHeader('Cache-Control', 'no-cache, no-transform')
    res.setHeader('Connection', 'keep-alive')
    res.flushHeaders?.()

    writeSse(res, 'start', { ok: true })

    const result = await runChatStream({
      message: body.message,
      sessionId: body.sessionId,
      onChunk: (text) => writeSse(res, 'chunk', { text }),
    })

    writeSse(res, 'done', {
      sessionId: result.sessionId,
      sources: result.sources,
    })
    res.end()
  } catch (e) {
    if (res.headersSent) {
      writeSse(res, 'error', { error: 'Stream failed' })
      return res.end()
    }
    next(e)
  }
}
