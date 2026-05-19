export type Role = 'customer' | 'seller_admin' | 'platform_admin' | 'support_agent' | 'fraud_analyst'

export interface UserClaims {
  userId: string
  role: Role
  permissions: string[]
}

export interface TokenPayload extends UserClaims {
  jti: string
}

export interface AuditEntry {
  id: string
  actorUserId?: string
  action: string
  entitySchema: string
  entityTable: string
  entityId: string
  oldData?: Record<string, unknown>
  newData?: Record<string, unknown>
  ipAddress?: string
  userAgent?: string
  createdAt: string
}
