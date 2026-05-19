import type { AdminRole, Permission } from './types.js'

export const ROLE_PERMISSIONS: Record<AdminRole, Permission[]> = {
  platform_admin: [
    'dashboard.view',
    'orders.read',
    'orders.write',
    'refunds.read',
    'refunds.write',
    'sellers.read',
    'sellers.approve',
    'fraud.read',
    'fraud.write',
    'users.read',
    'users.ban',
    'campaigns.read',
    'campaigns.write',
    'banners.read',
    'banners.write',
    'roles.read',
    'roles.write',
    'tickets.read',
    'tickets.write',
    'analytics.export',
  ],
  support_agent: [
    'dashboard.view',
    'orders.read',
    'orders.write',
    'refunds.read',
    'refunds.write',
    'tickets.read',
    'tickets.write',
    'users.read',
  ],
  fraud_analyst: [
    'dashboard.view',
    'orders.read',
    'fraud.read',
    'fraud.write',
    'users.read',
    'users.ban',
    'analytics.export',
  ],
  marketing: [
    'dashboard.view',
    'campaigns.read',
    'campaigns.write',
    'banners.read',
    'banners.write',
    'analytics.export',
  ],
}

export function hasPermission(userPerms: Permission[], required: Permission): boolean {
  return userPerms.includes(required)
}
