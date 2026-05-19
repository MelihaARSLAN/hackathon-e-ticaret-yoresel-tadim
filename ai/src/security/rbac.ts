import type { Role } from './types.js'

/** platform.audit_logs + auth.permissions ile uyumlu */
export const ROLE_PERMISSIONS: Record<Role, string[]> = {
  customer: ['orders.own', 'profile.edit'],
  seller_admin: [
    'products.read',
    'products.write',
    'orders.read',
    'orders.write',
    'shipping.write',
    'campaigns.write',
    'analytics.read',
  ],
  platform_admin: ['*'],
  support_agent: ['orders.read', 'orders.write', 'tickets.read', 'tickets.write'],
  fraud_analyst: ['fraud.read', 'fraud.write', 'users.ban'],
}

export function resolvePermissions(role: Role): string[] {
  return ROLE_PERMISSIONS[role] ?? []
}

export function hasPermission(userPermissions: string[], required: string): boolean {
  if (userPermissions.includes('*')) return true
  if (userPermissions.includes(required)) return true
  const [resource] = required.split('.')
  return userPermissions.includes(`${resource}.*`)
}

export function requirePermissions(...required: string[]) {
  return (userPermissions: string[]): boolean => required.every((p) => hasPermission(userPermissions, p))
}
