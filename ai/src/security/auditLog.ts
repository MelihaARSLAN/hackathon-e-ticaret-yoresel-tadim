import { randomUUID } from 'node:crypto'
import type { AuditEntry } from './types.js'
import { getSecurityConfig } from './config.js'

/** Production: platform.audit_logs + Kafka → cold storage */
const buffer: AuditEntry[] = []
const MAX_BUFFER = 10_000

export interface AuditWriteInput {
  actorUserId?: string
  action: string
  entitySchema: string
  entityTable: string
  entityId: string
  oldData?: Record<string, unknown>
  newData?: Record<string, unknown>
  ipAddress?: string
  userAgent?: string
}

export function writeAuditLog(input: AuditWriteInput): AuditEntry | null {
  if (!getSecurityConfig().AUDIT_LOG_ENABLED) return null

  const entry: AuditEntry = {
    id: randomUUID(),
    ...input,
    createdAt: new Date().toISOString(),
  }

  buffer.push(entry)
  if (buffer.length > MAX_BUFFER) buffer.shift()

  if (process.env.NODE_ENV !== 'production') {
    console.info('[audit]', entry.action, entry.entityTable, entry.entityId)
  }

  return entry
}

export function queryAuditLogs(limit = 50): AuditEntry[] {
  return buffer.slice(-limit).reverse()
}

/**
 * PostgreSQL insert örneği (immutable):
 * INSERT INTO platform.audit_logs (actor_user_id, entity_schema, entity_table, entity_id, action, old_data, new_data, ip_address, user_agent)
 * VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
 */
