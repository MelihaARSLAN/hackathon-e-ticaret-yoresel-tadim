import { adminStore } from '../store.js'
import type {
  AdminOrder,
  Banner,
  Campaign,
  FraudAlert,
  RefundStatus,
  OrderStatus,
  SellerStatus,
  FraudStatus,
  TicketStatus,
} from '../types.js'

export interface ListQuery {
  page?: number
  pageSize?: number
  search?: string
  status?: string
  sort?: string
}

function paginate<T>(items: T[], page = 1, pageSize = 20): { items: T[]; total: number; page: number; pageSize: number } {
  const p = Math.max(1, page)
  const ps = Math.min(100, Math.max(1, pageSize))
  const start = (p - 1) * ps
  return { items: items.slice(start, start + ps), total: items.length, page: p, pageSize: ps }
}

function searchFilter<T extends Record<string, unknown>>(items: T[], q: string | undefined, keys: (keyof T)[]): T[] {
  if (!q?.trim()) return items
  const lower = q.toLowerCase()
  return items.filter((item) => keys.some((k) => String(item[k] ?? '').toLowerCase().includes(lower)))
}

export function listOrders(query: ListQuery) {
  let items = [...adminStore.orders]
  if (query.status) items = items.filter((o) => o.status === query.status)
  items = searchFilter(items, query.search, ['orderNumber', 'customerName', 'customerEmail', 'sellerName'])
  items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  return paginate(items, query.page, query.pageSize)
}

export function updateOrder(id: string, patch: { status?: OrderStatus }): AdminOrder | null {
  const o = adminStore.orders.find((x) => x.id === id)
  if (!o) return null
  if (patch.status) {
    o.status = patch.status
    o.updatedAt = new Date().toISOString()
  }
  return o
}

export function listRefunds(query: ListQuery) {
  let items = [...adminStore.refunds]
  if (query.status) items = items.filter((r) => r.status === query.status)
  items = searchFilter(items, query.search, ['orderNumber', 'customerName'])
  return paginate(items, query.page, query.pageSize)
}

export function updateRefund(id: string, status: RefundStatus) {
  const r = adminStore.refunds.find((x) => x.id === id)
  if (!r) return null
  r.status = status
  if (status === 'processed' || status === 'approved') r.processedAt = new Date().toISOString()
  return r
}

export function listSellers(query: ListQuery) {
  let items = [...adminStore.sellers]
  if (query.status) items = items.filter((s) => s.status === query.status)
  items = searchFilter(items, query.search, ['companyName', 'contactName', 'email'])
  return paginate(items, query.page, query.pageSize)
}

export function updateSeller(id: string, status: SellerStatus) {
  const s = adminStore.sellers.find((x) => x.id === id)
  if (!s) return null
  s.status = status
  s.reviewedAt = new Date().toISOString()
  return s
}

export function listFraud(query: ListQuery) {
  let items = [...adminStore.fraudAlerts]
  if (query.status) items = items.filter((f) => f.status === query.status)
  return paginate(items, query.page, query.pageSize)
}

export function updateFraud(id: string, status: FraudStatus) {
  const f = adminStore.fraudAlerts.find((x) => x.id === id)
  if (!f) return null
  f.status = status
  return f
}

export function listUsers(query: ListQuery) {
  let items = [...adminStore.users]
  items = searchFilter(items, query.search, ['name', 'email'])
  return paginate(items, query.page, query.pageSize)
}

export function banUser(id: string, banned: boolean, banReason?: string) {
  const u = adminStore.users.find((x) => x.id === id)
  if (!u) return null
  u.banned = banned
  u.banReason = banned ? banReason ?? 'Yönetici tarafından engellendi' : undefined
  return u
}

export function listCampaigns(query: ListQuery) {
  return paginate([...adminStore.campaigns], query.page, query.pageSize)
}

export function createCampaign(data: Omit<Campaign, 'id' | 'usageCount'>) {
  const c: Campaign = { ...data, id: `camp-${Date.now()}`, usageCount: 0 }
  adminStore.campaigns.push(c)
  return c
}

export function updateCampaign(id: string, patch: Partial<Campaign>) {
  const c = adminStore.campaigns.find((x) => x.id === id)
  if (!c) return null
  Object.assign(c, patch)
  return c
}

export function deleteCampaign(id: string) {
  const idx = adminStore.campaigns.findIndex((x) => x.id === id)
  if (idx < 0) return false
  adminStore.campaigns.splice(idx, 1)
  return true
}

export function listBanners() {
  return [...adminStore.banners].sort((a, b) => a.sortOrder - b.sortOrder)
}

export function createBanner(data: Omit<Banner, 'id'>) {
  const b: Banner = { ...data, id: `ban-${Date.now()}` }
  adminStore.banners.push(b)
  return b
}

export function updateBanner(id: string, patch: Partial<Banner>) {
  const b = adminStore.banners.find((x) => x.id === id)
  if (!b) return null
  Object.assign(b, patch)
  return b
}

export function deleteBanner(id: string) {
  const idx = adminStore.banners.findIndex((x) => x.id === id)
  if (idx < 0) return false
  adminStore.banners.splice(idx, 1)
  return true
}

export function listRoles() {
  return adminStore.roles
}

export function updateRolePermissions(id: string, permissions: import('../types.js').Permission[]) {
  const r = adminStore.roles.find((x) => x.id === id)
  if (!r) return null
  r.permissions = permissions
  return r
}

export function listTickets(query: ListQuery) {
  let items = [...adminStore.tickets]
  if (query.status) items = items.filter((t) => t.status === query.status)
  items = searchFilter(items, query.search, ['subject', 'customerName', 'customerEmail'])
  return paginate(items, query.page, query.pageSize)
}

export function updateTicket(id: string, patch: { status?: TicketStatus; assignee?: string; priority?: import('../types.js').TicketPriority }) {
  const t = adminStore.tickets.find((x) => x.id === id)
  if (!t) return null
  Object.assign(t, patch, { updatedAt: new Date().toISOString() })
  return t
}

export function toCsv(rows: Record<string, unknown>[], columns: string[]): string {
  const header = columns.join(',')
  const lines = rows.map((row) =>
    columns.map((c) => `"${String(row[c] ?? '').replace(/"/g, '""')}"`).join(','),
  )
  return [header, ...lines].join('\n')
}
