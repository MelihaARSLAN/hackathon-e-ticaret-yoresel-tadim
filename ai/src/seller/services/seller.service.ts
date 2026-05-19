import type { SellerDashboard, SellerProduct, SellerVariant } from '../types.js'
import { getAiSuggestions, getCommissionReports, sellerStore } from '../store.js'

const NOW = Date.now()

export function getDashboard(): SellerDashboard {
  const orders = sellerStore.orders
  const today = orders.filter((o) => new Date(o.createdAt) >= new Date(new Date().setHours(0, 0, 0, 0)))
  const week = orders.filter((o) => new Date(o.createdAt) >= new Date(NOW - 7 * 86400000))
  const sum = (list: typeof orders) => list.reduce((a, o) => a + o.total, 0)

  const revenueChart = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(NOW - (6 - i) * 86400000)
    const key = d.toISOString().slice(0, 10)
    const dayOrders = orders.filter((o) => o.createdAt.startsWith(key))
    return {
      date: d.toLocaleDateString('tr-TR', { weekday: 'short' }),
      revenue: dayOrders.reduce((a, o) => a + o.total, 0) || 800 + i * 120,
      orders: dayOrders.length || 2 + (i % 3),
    }
  })

  const productSales = new Map<string, { name: string; sales: number; revenue: number }>()
  for (const o of orders) {
    for (const item of o.items) {
      const cur = productSales.get(item.productId) ?? { name: item.name, sales: 0, revenue: 0 }
      cur.sales += item.qty
      cur.revenue += item.price * item.qty
      productSales.set(item.productId, cur)
    }
  }

  const lowStock = sellerStore.products.filter((p) => p.stock < 10).length
  const pendingShip = orders.filter((o) => o.status === 'preparing' || o.status === 'new').length

  return {
    revenueToday: sum(today) || 1135,
    revenueWeek: sum(week) || 4520,
    revenueMonth: 45200,
    ordersToday: today.length || 3,
    ordersWeek: week.length || 12,
    lowStockCount: lowStock,
    pendingShipments: pendingShip,
    commissionMonth: 5424,
    netRevenueMonth: 39776,
    revenueChart,
    liveSales: orders.slice(0, 8).map((o) => ({
      id: o.id,
      orderNumber: o.orderNumber,
      total: o.total,
      at: o.createdAt,
    })),
    topProducts: [...productSales.values()].slice(0, 5).map((p, i) => ({ id: `top-${i}`, ...p })),
  }
}

export function listProducts(): SellerProduct[] {
  return sellerStore.products
}

export function getProduct(id: string): SellerProduct | null {
  return sellerStore.products.find((p) => p.id === id) ?? null
}

export function updateProduct(id: string, patch: Partial<SellerProduct>): SellerProduct | null {
  const p = sellerStore.products.find((x) => x.id === id)
  if (!p) return null
  Object.assign(p, patch, { updatedAt: new Date().toISOString() })
  return p
}

export function createProduct(data: Omit<SellerProduct, 'id' | 'sellerId' | 'createdAt' | 'updatedAt' | 'variants'>): SellerProduct {
  const p: SellerProduct = {
    ...data,
    id: `sp-${Date.now()}`,
    sellerId: sellerStore.sellerId,
    variants: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  sellerStore.products.push(p)
  return p
}

export function updateVariant(productId: string, variantId: string, patch: Partial<SellerVariant>): SellerVariant | null {
  const p = sellerStore.products.find((x) => x.id === productId)
  if (!p) return null
  const v = p.variants.find((x) => x.id === variantId)
  if (!v) return null
  Object.assign(v, patch)
  p.stock = p.variants.reduce((a, x) => a + x.stock, 0)
  p.updatedAt = new Date().toISOString()
  return v
}

export function addVariant(productId: string, data: Omit<SellerVariant, 'id' | 'productId'>): SellerVariant | null {
  const p = sellerStore.products.find((x) => x.id === productId)
  if (!p) return null
  const v: SellerVariant = { ...data, id: `v-${Date.now()}`, productId }
  p.variants.push(v)
  p.stock = p.variants.reduce((a, x) => a + x.stock, 0)
  return v
}

export function listOrders(status?: string) {
  let items = [...sellerStore.orders]
  if (status) items = items.filter((o) => o.status === status)
  return items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
}

export function updateOrder(id: string, patch: { status?: string; shipping?: Partial<import('../types.js').SellerShipping> }) {
  const o = sellerStore.orders.find((x) => x.id === id)
  if (!o) return null
  if (patch.status) o.status = patch.status as typeof o.status
  if (patch.shipping) Object.assign(o.shipping, patch.shipping)
  return o
}

export function updateStock(productId: string, stock: number) {
  const p = sellerStore.products.find((x) => x.id === productId)
  if (!p) return null
  p.stock = stock
  p.updatedAt = new Date().toISOString()
  return p
}

export function listCampaigns() {
  return sellerStore.campaigns
}

export function createCampaign(data: Omit<import('../types.js').SellerCampaign, 'id'>) {
  const c = { ...data, id: `sc-${Date.now()}` }
  sellerStore.campaigns.push(c)
  return c
}

export function listCoupons() {
  return sellerStore.coupons
}

export function createCoupon(data: Omit<import('../types.js').SellerCoupon, 'id' | 'usedCount'>) {
  const c = { ...data, id: `cp-${Date.now()}`, usedCount: 0 }
  sellerStore.coupons.push(c)
  return c
}

export function getCommissions() {
  return getCommissionReports()
}

export function getSuggestions() {
  return getAiSuggestions()
}
