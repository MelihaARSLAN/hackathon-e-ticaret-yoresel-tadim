/** API kapalıyken demo mod — backend ile aynı yanıt şekilleri */

const dashboard = {
  revenueToday: 4280,
  revenueWeek: 28450,
  revenueMonth: 112300,
  ordersToday: 12,
  ordersWeek: 86,
  avgOrderValue: 385,
  conversionRate: 3.2,
  activeUsers: 4,
  pendingRefunds: 1,
  pendingSellers: 2,
  openFraudAlerts: 2,
  openTickets: 2,
  revenueChart: Array.from({ length: 14 }, (_, i) => ({
    date: new Date(Date.now() - (13 - i) * 86400000).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' }),
    revenue: 1200 + i * 180,
    orders: 3 + (i % 5),
  })),
  categoryChart: [
    { name: 'Bal', value: 4200 },
    { name: 'Süt Ürünleri', value: 3100 },
    { name: 'Diğer', value: 2400 },
  ],
  topProducts: [
    { id: 'p1', name: 'Rize Çiçek Balı', sales: 42, revenue: 17640 },
    { id: 'p2', name: 'Giresun Fındığı', sales: 28, revenue: 7980 },
  ],
}

const orders = {
  items: [
    { id: 'ord-1', orderNumber: 'YT-20261001', customerName: 'Ayşe Yılmaz', sellerName: 'Karadeniz Arıcılık', total: 420, status: 'paid', shippingCity: 'İstanbul', createdAt: new Date().toISOString() },
    { id: 'ord-2', orderNumber: 'YT-20261002', customerName: 'Mehmet Kaya', sellerName: 'Anadolu Gurme', total: 285, status: 'processing', shippingCity: 'Ankara', createdAt: new Date().toISOString() },
  ],
  total: 2,
  page: 1,
  pageSize: 20,
}

export async function demoFetch(path, options = {}) {
  await new Promise((r) => setTimeout(r, 120))
  const method = (options.method || 'GET').toUpperCase()

  if (path === '/auth/me') return { user: JSON.parse(localStorage.getItem('yt_admin_user') || 'null') }
  if (path === '/auth/logout') return { ok: true }
  if (path === '/dashboard') return dashboard
  if (path === '/dashboard/live-sales') {
    return {
      sales: orders.items.map((o) => ({
        id: o.id,
        orderNumber: o.orderNumber,
        customerName: o.customerName,
        total: o.total,
        city: o.shippingCity,
        at: o.createdAt,
      })),
    }
  }
  if (path.startsWith('/orders')) {
    if (method === 'PATCH') return { ...orders.items[0], status: JSON.parse(options.body || '{}').status }
    return orders
  }
  if (path.startsWith('/refunds')) return { items: [{ id: 'ref-1', orderNumber: 'YT-20261002', customerName: 'Mehmet Kaya', amount: 285, reason: 'Hasarlı ürün', status: 'pending', createdAt: new Date().toISOString() }], total: 1, page: 1, pageSize: 20 }
  if (path.startsWith('/sellers')) return { items: [{ id: 'sel-p1', companyName: 'Artvin Yayla', contactName: 'Hasan Çelik', email: 'hasan@test.com', region: 'Artvin', productCount: 12, status: 'pending', submittedAt: new Date().toISOString() }], total: 1, page: 1, pageSize: 20 }
  if (path.startsWith('/fraud')) return { items: [{ id: 'fr-1', orderNumber: 'YT-20261021', type: 'velocity', severity: 'high', status: 'open', score: 0.89, description: 'Hızlı sipariş', createdAt: new Date().toISOString() }], total: 1, page: 1, pageSize: 20 }
  if (path.startsWith('/users')) return { items: [{ id: 'u1', name: 'Ayşe Yılmaz', email: 'ayse@mail.com', ordersCount: 8, totalSpent: 3240, banned: false, createdAt: '2025-01-01', lastLoginAt: new Date().toISOString() }], total: 1, page: 1, pageSize: 20 }
  if (path.startsWith('/campaigns')) return { items: [{ id: 'camp-1', name: 'Bahar İndirimi', code: 'BAHAR20', discountPercent: 20, minOrder: 300, startsAt: '2026-03-01', endsAt: '2026-05-31', active: true, usageCount: 342 }], total: 1, page: 1, pageSize: 20 }
  if (path === '/banners') return { items: [{ id: 'ban-1', title: 'Yöresel Lezzetler', subtitle: 'Türkiye geneli', imageUrl: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=800', link: '/urunler', position: 'hero', active: true, sortOrder: 1 }] }
  if (path === '/roles') return { items: [{ id: 'role-1', code: 'platform_admin', name: 'Platform Yöneticisi', description: 'Tam erişim', permissions: dashboard ? [] : [] }] }
  if (path.startsWith('/tickets')) return { items: [{ id: 'tkt-1', subject: 'Siparişim gelmedi', customerName: 'Ayşe Yılmaz', customerEmail: 'ayse@mail.com', category: 'Kargo', priority: 'high', status: 'open', messages: 3, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }], total: 1, page: 1, pageSize: 20 }

  return {}
}
