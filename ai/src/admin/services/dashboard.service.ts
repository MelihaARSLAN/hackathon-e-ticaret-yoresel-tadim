import type { DashboardAnalytics, LiveSaleEvent } from '../types.js'
import { adminStore } from '../store.js'

const NOW = Date.now()

export function getDashboardAnalytics(): DashboardAnalytics {
  const orders = adminStore.orders
  const delivered = orders.filter((o) => o.status === 'delivered' || o.status === 'shipped' || o.status === 'paid')
  const todayStart = new Date()
  todayStart.setHours(0, 0, 0, 0)

  const todayOrders = orders.filter((o) => new Date(o.createdAt) >= todayStart)
  const weekOrders = orders.filter((o) => new Date(o.createdAt) >= new Date(NOW - 7 * 86400000))
  const monthOrders = orders.filter((o) => new Date(o.createdAt) >= new Date(NOW - 30 * 86400000))

  const sum = (list: typeof orders) => list.reduce((a, o) => a + o.total, 0)

  const revenueChart = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(NOW - (13 - i) * 86400000)
    const key = d.toISOString().slice(0, 10)
    const dayOrders = orders.filter((o) => o.createdAt.startsWith(key))
    return {
      date: d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' }),
      revenue: dayOrders.reduce((a, o) => a + o.total, 0),
      orders: dayOrders.length,
    }
  })

  const categoryMap = new Map<string, number>()
  for (const o of delivered) {
    for (const item of o.items) {
      const cat = item.name.includes('Bal') ? 'Bal' : item.name.includes('Peynir') ? 'Süt Ürünleri' : 'Diğer'
      categoryMap.set(cat, (categoryMap.get(cat) ?? 0) + item.price * item.qty)
    }
  }

  const productSales = new Map<string, { name: string; sales: number; revenue: number }>()
  for (const o of delivered) {
    for (const item of o.items) {
      const cur = productSales.get(item.productId) ?? { name: item.name, sales: 0, revenue: 0 }
      cur.sales += item.qty
      cur.revenue += item.price * item.qty
      productSales.set(item.productId, cur)
    }
  }

  return {
    revenueToday: sum(todayOrders),
    revenueWeek: sum(weekOrders),
    revenueMonth: sum(monthOrders),
    ordersToday: todayOrders.length,
    ordersWeek: weekOrders.length,
    avgOrderValue: delivered.length ? Math.round(sum(delivered) / delivered.length) : 0,
    conversionRate: 3.2,
    activeUsers: adminStore.users.filter((u) => !u.banned).length,
    pendingRefunds: adminStore.refunds.filter((r) => r.status === 'pending').length,
    pendingSellers: adminStore.sellers.filter((s) => s.status === 'pending').length,
    openFraudAlerts: adminStore.fraudAlerts.filter((f) => f.status === 'open' || f.status === 'investigating').length,
    openTickets: adminStore.tickets.filter((t) => t.status === 'open' || t.status === 'in_progress').length,
    revenueChart,
    categoryChart: [...categoryMap.entries()].map(([name, value]) => ({ name, value })),
    topProducts: [...productSales.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 5).map((p, i) => ({
      id: `top-${i}`,
      ...p,
    })),
  }
}

export function getLiveSales(limit = 20): LiveSaleEvent[] {
  return adminStore.orders
    .filter((o) => o.status === 'paid' || o.status === 'processing')
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, limit)
    .map((o) => ({
      id: o.id,
      orderNumber: o.orderNumber,
      customerName: o.customerName,
      total: o.total,
      city: o.shippingCity,
      at: o.createdAt,
    }))
}

export function appendLiveSale(order: (typeof adminStore.orders)[0]): LiveSaleEvent {
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    customerName: order.customerName,
    total: order.total,
    city: order.shippingCity,
    at: new Date().toISOString(),
  }
}
