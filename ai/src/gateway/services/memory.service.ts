import { randomUUID } from 'crypto'
import type { ChatMessage } from '../types/index.js'
import { env } from '../config/env.js'

type Session = {
  id: string
  messages: ChatMessage[]
  updatedAt: number
}

const sessions = new Map<string, Session>()

function prune() {
  const now = Date.now()
  for (const [id, s] of sessions) {
    if (now - s.updatedAt > env.MEMORY_TTL_MS) sessions.delete(id)
  }
}

export function createSession(): string {
  prune()
  const id = randomUUID()
  sessions.set(id, { id, messages: [], updatedAt: Date.now() })
  return id
}

export function getOrCreateSession(sessionId?: string): string {
  prune()
  if (sessionId && sessions.has(sessionId)) return sessionId
  return createSession()
}

export function getHistory(sessionId: string): ChatMessage[] {
  return sessions.get(sessionId)?.messages ?? []
}

export function appendMessage(sessionId: string, role: ChatMessage['role'], content: string) {
  const session = sessions.get(sessionId)
  if (!session) return
  session.messages.push({ role, content, at: Date.now() })
  if (session.messages.length > env.MEMORY_MAX_MESSAGES) {
    session.messages = session.messages.slice(-env.MEMORY_MAX_MESSAGES)
  }
  session.updatedAt = Date.now()
}

export function clearSession(sessionId: string) {
  sessions.delete(sessionId)
}
