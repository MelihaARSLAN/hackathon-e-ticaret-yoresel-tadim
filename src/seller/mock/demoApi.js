const dashboard = {
  revenueToday: 1135,
  revenueWeek: 4520,
  revenueMonth: 45200,
  ordersToday: 3,
  ordersWeek: 12,
  lowStockCount: 2,
  pendingShipments: 2,
  commissionMonth: 5424,
  netRevenueMonth: 39776,
  revenueChart: [
    { date: 'Pzt', revenue: 920, orders: 3 },
    { date: 'Sal', revenue: 1100, orders: 4 },
    { date: 'Çar', revenue: 850, orders: 2 },
    { date: 'Per', revenue: 1340, orders: 5 },
    { date: 'Cum', revenue: 1520, orders: 6 },
    { date: 'Cmt', revenue: 1780, orders: 7 },
    { date: 'Paz', revenue: 1135, orders: 3 },
  ],
  liveSales: [
    { id: '1', orderNumber: 'YT-S-2401', total: 840, at: new Date().toISOString() },
    { id: '2', orderNumber: 'YT-S-2402', total: 295, at: new Date().toISOString() },
  ],
  topProducts: [
    { id: 'sp-1', name: 'Rize Çiçek Balı', sales: 42, revenue: 17640 },
    { id: 'sp-2', name: 'Karakovan Balı', sales: 28, revenue: 8260 },
  ],
}

const products = {
  items: [
    {
      id: 'sp-1',
      name: 'Rize Çiçek Balı 500g',
      slug: 'rize-cicek-bali-500',
      category: 'bal-pekmez',
      price: 420,
      compareAtPrice: 480,
      stock: 32,
      sku: 'BAL-RIZE-500',
      status: 'active',
      imageUrl: 'https://images.unsplash.com/photo-1587049352846-4a222e2d4054?w=400',
      description: 'Doğal çiçek balı',
      variants: [
        { id: 'v-1', productId: 'sp-1', name: '500g', sku: 'BAL-RIZE-500', price: 420, stock: 20, attributes: { gramaj: '500g' } },
        { id: 'v-2', productId: 'sp-1', name: '1kg', sku: 'BAL-RIZE-1K', price: 780, stock: 12, attributes: { gramaj: '1kg' } },
      ],
    },
    {
      id: 'sp-2',
      name: 'Karakovan Balı 250g',
      price: 295,
      stock: 8,
      sku: 'BAL-KARA-250',
      status: 'active',
      imageUrl: 'https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?w=400',
      variants: [{ id: 'v-3', productId: 'sp-2', name: '250g', sku: 'BAL-KARA-250', price: 295, stock: 8, attributes: {} }],
    },
  ],
}

export async function demoFetch(path, options = {}) {
  await new Promise((r) => setTimeout(r, 100))
  const method = (options.method || 'GET').toUpperCase()

  if (path === '/auth/me') return { user: JSON.parse(localStorage.getItem('yt_seller_user') || 'null') }
  if (path === '/auth/logout') return { ok: true }
  if (path === '/dashboard') return dashboard
  if (path === '/products' && method === 'GET') return products
  if (path.startsWith('/products') && method === 'PATCH') return { ...products.items[0], ...JSON.parse(options.body || '{}') }
  if (path.includes('/stock') && method === 'PATCH') return { ...products.items[0], stock: JSON.parse(options.body || '{}').stock }
  if (path.includes('/variants') && method === 'POST') return { id: 'v-new', productId: 'sp-1', name: 'Yeni', sku: 'NEW', price: 100, stock: 10, attributes: {} }
  if (path === '/orders') {
    return {
      items: [
        { id: 'so-1', orderNumber: 'YT-S-2401', customerName: 'Ayşe Y.', items: [{ name: 'Rize Balı', qty: 2, price: 420 }], total: 840, commission: 100.8, netRevenue: 739.2, status: 'new', shipping: { carrier: '', trackingNumber: '', status: 'pending' }, createdAt: new Date().toISOString() },
        { id: 'so-2', orderNumber: 'YT-S-2402', customerName: 'Mehmet K.', items: [{ name: 'Karakovan', qty: 1, price: 295 }], total: 295, commission: 35.4, netRevenue: 259.6, status: 'preparing', shipping: { carrier: 'Yurtiçi', trackingNumber: 'YT9847293847', status: 'picked_up' }, createdAt: new Date().toISOString() },
      ],
    }
  }
  if (path.startsWith('/orders/') && method === 'PATCH') return { id: 'so-1', orderNumber: 'YT-S-2401', status: 'shipped', shipping: { carrier: 'Aras', trackingNumber: 'AR123', status: 'in_transit' } }
  if (path === '/campaigns') return { items: [{ id: 'sc-1', name: 'Bal Haftası', discountPercent: 15, startsAt: '2026-05-01', endsAt: '2026-05-15', active: true, productIds: ['sp-1'] }] }
  if (path === '/coupons') return { items: [{ id: 'cp-1', code: 'BALCI15', discountPercent: 15, minOrder: 200, usageLimit: 100, usedCount: 34, active: true, expiresAt: '2026-06-30' }] }
  if (path === '/commissions') return { items: [{ period: 'Mayıs 2026', grossRevenue: 45200, commissionRate: 0.12, commissionAmount: 5424, netPayout: 39776, orderCount: 128 }], rate: 0.12 }
  if (path === '/ai/suggestions') {
    return {
      suggestions: [
        { id: 'ai-1', type: 'stock', title: 'Stok uyarısı', description: 'Karakovan stoku düşük — yeniden stoklayın.', impact: 'high', action: 'Stok artır' },
        { id: 'ai-2', type: 'pricing', title: 'Fiyat önerisi', description: '%5 indirim satışları artırabilir.', impact: 'medium', action: 'Fiyat güncelle' },
        { id: 'ai-3', type: 'campaign', title: 'Hafta sonu kampanyası', description: 'Cumartesi-Pazar %10 indirim önerilir.', impact: 'high', action: 'Kampanya oluştur' },
      ],
    }
  }
  if (path === '/campaigns' && method === 'POST') return { id: 'sc-new', ...JSON.parse(options.body || '{}') }
  if (path === '/coupons' && method === 'POST') return { id: 'cp-new', usedCount: 0, ...JSON.parse(options.body || '{}') }
  return {}
}
