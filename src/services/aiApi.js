/**
 * AI Gateway client — API key ASLA frontend'de tutulmaz.
 * Tüm istekler Vite proxy → backend (port 3001)
 */
const API_BASE = import.meta.env.VITE_AI_API_URL ?? ''

const SESSION_KEY = 'yt-ai-session'

export function getAiSessionId() {
  try {
    return localStorage.getItem(SESSION_KEY) || ''
  } catch {
    return ''
  }
}

export function setAiSessionId(id) {
  try {
    if (id) localStorage.setItem(SESSION_KEY, id)
  } catch {
    /* ignore */
  }
}

async function postJson(path, body) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.error || `AI API hatası (${res.status})`)
  }
  return res.json()
}

export async function checkAiHealth() {
  try {
    const res = await fetch(`${API_BASE}/api/health`)
    if (!res.ok) return { ok: false, gemini: false }
    const data = await res.json()
    return { ok: true, gemini: Boolean(data.gemini) }
  } catch {
    return { ok: false, gemini: false }
  }
}

/** Semantik arama + niyet analizi */
export function fetchAiSearch(query, limit = 8) {
  return postJson('/api/ai/search', { query, limit })
}

/** Yöresel Tadım Kutusu */
export function fetchAiBox(payload) {
  return postJson('/api/ai/box', payload)
}

/**
 * Streaming chat (SSE)
 * @param {{ message: string, sessionId?: string, onChunk?: (text: string) => void, onDone?: (payload: object) => void, onError?: (err: Error) => void, signal?: AbortSignal }} opts
 */
export async function streamAiChat(opts) {
  const { message, sessionId, onChunk, onDone, onError, signal } = opts
  const res = await fetch(`${API_BASE}/api/ai/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message,
      sessionId: sessionId || getAiSessionId() || undefined,
      stream: true,
    }),
    signal,
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    const e = new Error(err.error || `Chat hatası (${res.status})`)
    onError?.(e)
    throw e
  }

  const reader = res.body?.getReader()
  if (!reader) throw new Error('Streaming desteklenmiyor')

  const decoder = new TextDecoder()
  let buffer = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })

    const parts = buffer.split('\n\n')
    buffer = parts.pop() ?? ''

    for (const part of parts) {
      const lines = part.split('\n')
      let event = 'message'
      let data = ''
      for (const line of lines) {
        if (line.startsWith('event:')) event = line.slice(6).trim()
        if (line.startsWith('data:')) data += line.slice(5).trim()
      }
      if (!data) continue
      try {
        const parsed = JSON.parse(data)
        if (event === 'chunk' && parsed.text) onChunk?.(parsed.text)
        if (event === 'done') {
          if (parsed.sessionId) setAiSessionId(parsed.sessionId)
          onDone?.(parsed)
        }
        if (event === 'error') onError?.(new Error(parsed.error || 'Stream error'))
      } catch {
        /* ignore parse */
      }
    }
  }
}

/** Non-streaming fallback */
export function fetchAiChat(message, sessionId) {
  return postJson('/api/ai/chat', {
    message,
    sessionId: sessionId || getAiSessionId() || undefined,
    stream: false,
  })
}
