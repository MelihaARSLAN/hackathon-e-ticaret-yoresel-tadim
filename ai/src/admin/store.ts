import type {
  AdminOrder,
  AdminRefund,
  AdminSeller,
  AdminUser,
  Banner,
  Campaign,
  FraudAlert,
  PlatformUser,
  RoleDefinition,
  SupportTicket,
} from './types.js'
import { ROLE_PERMISSIONS } from './permissions.js'

const now = Date.now()
const iso = (offsetMs: number) => new Date(now - offsetMs).toISOString()

function genOrders(): AdminOrder[] {
  const statuses: AdminOrder['status'][] = ['pending', 'paid', 'processing', 'shipped', 'delivered', 'cancelled']
  const cities = ['İstanbul', 'Ankara', 'İzmir', 'Bursa', 'Antalya', 'Trabzon', 'Gaziantep']
  const products = [
    { id: 'p1', name: 'Rize Çiçek Balı', price: 420 },
    { id: 'p2', name: 'Giresun Fındığı', price: 285 },
    { id: 'p3', name: 'Erzurum Çedar Peyniri', price: 195 },
    { id: 'p4', name: 'Antep Pekmezi', price: 165 },
    { id: 'p5', name: 'Kars Gravyer', price: 340 },
  ]
  const customers = [
    { id: 'u1', name: 'Ayşe Yılmaz', email: 'ayse@mail.com' },
    { id: 'u2', name: 'Mehmet Kaya', email: 'mehmet@mail.com' },
    { id: 'u3', name: 'Zeynep Demir', email: 'zeynep@mail.com' },
    { id: 'u4', name: 'Ali Öztürk', email: 'ali@mail.com' },
    { id: 'u5', name: 'Fatma Arslan', email: 'fatma@mail.com' },
  ]
  const sellers = [
    { id: 's1', name: 'Karadeniz Arıcılık' },
    { id: 's2', name: 'Anadolu Gurme' },
    { id: 's3', name: 'Yayla Üreticileri' },
  ]

  return Array.from({ length: 48 }, (_, i) => {
    const p = products[i % products.length]!
    const c = customers[i % customers.length]!
    const s = sellers[i % sellers.length]!
    const qty = 1 + (i % 3)
    const total = p.price * qty
    return {
      id: `ord-${1000 + i}`,
      orderNumber: `YT-${2026}${String(1000 + i).padStart(4, '0')}`,
      customerId: c.id,
      customerName: c.name,
      customerEmail: c.email,
      sellerId: s.id,
      sellerName: s.name,
      items: [{ productId: p.id, name: p.name, qty, price: p.price }],
      total,
      status: statuses[i % statuses.length]!,
      paymentMethod: i % 2 === 0 ? 'Kredi Kartı' : 'Havale',
      shippingCity: cities[i % cities.length]!,
      createdAt: iso(i * 3_600_000),
      updatedAt: iso(i * 2_800_000),
      fraudScore: i % 7 === 0 ? 0.72 + (i % 3) * 0.08 : i % 11 === 0 ? 0.45 : undefined,
    }
  })
}

export const adminStore = {
  orders: genOrders(),
  refunds: [
    {
      id: 'ref-1',
      orderId: 'ord-1002',
      orderNumber: 'YT-20261002',
      customerName: 'Mehmet Kaya',
      amount: 285,
      reason: 'Ürün hasarlı geldi',
      status: 'pending' as const,
      createdAt: iso(86_400_000),
    },
    {
      id: 'ref-2',
      orderId: 'ord-1008',
      orderNumber: 'YT-20261008',
      customerName: 'Zeynep Demir',
      amount: 420,
      reason: 'Yanlış ürün gönderildi',
      status: 'approved' as const,
      createdAt: iso(172_800_000),
    },
    {
      id: 'ref-3',
      orderId: 'ord-1015',
      orderNumber: 'YT-20261015',
      customerName: 'Ali Öztürk',
      amount: 165,
      reason: 'Geç teslimat',
      status: 'processed' as const,
      createdAt: iso(259_200_000),
      processedAt: iso(200_000_000),
    },
  ] satisfies AdminRefund[],
  sellers: [
    {
      id: 'sel-p1',
      companyName: 'Artvin Yayla Ürünleri',
      contactName: 'Hasan Çelik',
      email: 'hasan@artvinyayla.com',
      taxId: '1234567890',
      region: 'Artvin',
      productCount: 12,
      status: 'pending',
      submittedAt: iso(48_000_000),
    },
    {
      id: 'sel-p2',
      companyName: 'Mardin Baharat Evi',
      contactName: 'Elif Şahin',
      email: 'elif@mardinbaharat.com',
      taxId: '9876543210',
      region: 'Mardin',
      productCount: 28,
      status: 'pending',
      submittedAt: iso(72_000_000),
    },
    {
      id: 'sel-1',
      companyName: 'Karadeniz Arıcılık',
      contactName: 'Murat Ak',
      email: 'murat@karadenizaricilik.com',
      taxId: '5551234567',
      region: 'Rize',
      productCount: 45,
      status: 'approved',
      submittedAt: iso(8_640_000_000),
      reviewedAt: iso(8_500_000_000),
    },
  ] satisfies AdminSeller[],
  fraudAlerts: [
    {
      id: 'fr-1',
      orderId: 'ord-1021',
      orderNumber: 'YT-20261021',
      type: 'velocity',
      severity: 'high',
      status: 'open',
      score: 0.89,
      description: 'Aynı kart ile 15 dk içinde 4 sipariş',
      createdAt: iso(1_800_000),
    },
    {
      id: 'fr-2',
      orderId: 'ord-1035',
      orderNumber: 'YT-20261035',
      type: 'address_mismatch',
      severity: 'medium',
      status: 'investigating',
      score: 0.62,
      description: 'Fatura ve teslimat adresi farklı ülke',
      createdAt: iso(7_200_000),
    },
    {
      id: 'fr-3',
      orderId: 'ord-1007',
      orderNumber: 'YT-20261007',
      type: 'high_value',
      severity: 'low',
      status: 'false_positive',
      score: 0.41,
      description: 'İlk siparişte yüksek sepet tutarı',
      createdAt: iso(864_000_000),
    },
  ] satisfies FraudAlert[],
  users: [
    { id: 'u1', name: 'Ayşe Yılmaz', email: 'ayse@mail.com', ordersCount: 8, totalSpent: 3240, banned: false, createdAt: iso(90 * 86400000), lastLoginAt: iso(3600000) },
    { id: 'u2', name: 'Mehmet Kaya', email: 'mehmet@mail.com', ordersCount: 3, totalSpent: 890, banned: false, createdAt: iso(60 * 86400000), lastLoginAt: iso(7200000) },
    { id: 'u3', name: 'Zeynep Demir', email: 'zeynep@mail.com', ordersCount: 12, totalSpent: 5120, banned: false, createdAt: iso(120 * 86400000), lastLoginAt: iso(1800000) },
    { id: 'u6', name: 'Spam Bot', email: 'bot@fake.net', ordersCount: 0, totalSpent: 0, banned: true, banReason: 'Otomatik bot trafiği', createdAt: iso(5 * 86400000), lastLoginAt: iso(86400000) },
  ] satisfies PlatformUser[],
  campaigns: [
    { id: 'camp-1', name: 'Bahar İndirimi', code: 'BAHAR20', discountPercent: 20, minOrder: 300, startsAt: '2026-03-01', endsAt: '2026-05-31', active: true, usageCount: 342 },
    { id: 'camp-2', name: 'İlk Sipariş', code: 'HOSGELDIN', discountPercent: 15, minOrder: 150, startsAt: '2026-01-01', endsAt: '2026-12-31', active: true, usageCount: 1205 },
    { id: 'camp-3', name: 'Kış Kampanyası', code: 'KIS10', discountPercent: 10, minOrder: 200, startsAt: '2025-12-01', endsAt: '2026-02-28', active: false, usageCount: 89 },
  ] satisfies Campaign[],
  banners: [
    { id: 'ban-1', title: 'Yöresel Lezzetler', subtitle: 'Türkiye\'nin dört bir yanından', imageUrl: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=1200', link: '/urunler', position: 'hero', active: true, sortOrder: 1 },
    { id: 'ban-2', title: 'Bal Hasadı', subtitle: '%20 indirim', imageUrl: 'https://images.unsplash.com/photo-1587049352846-4a222e2d4054?w=1200', link: '/urunler?kategori=bal-pekmez', position: 'hero', active: true, sortOrder: 2 },
    { id: 'ban-3', title: 'Üreticiden Sofranıza', subtitle: '', imageUrl: 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=800', link: '/urunler', position: 'sidebar', active: false, sortOrder: 3 },
  ] satisfies Banner[],
  roles: [
    { id: 'role-1', code: 'platform_admin', name: 'Platform Yöneticisi', description: 'Tam erişim', permissions: ROLE_PERMISSIONS.platform_admin },
    { id: 'role-2', code: 'support_agent', name: 'Destek Uzmanı', description: 'Sipariş ve destek', permissions: ROLE_PERMISSIONS.support_agent },
    { id: 'role-3', code: 'fraud_analyst', name: 'Fraud Analisti', description: 'Dolandırıcılık ve ban', permissions: ROLE_PERMISSIONS.fraud_analyst },
    { id: 'role-4', code: 'marketing', name: 'Pazarlama', description: 'Kampanya ve banner', permissions: ROLE_PERMISSIONS.marketing },
  ] satisfies RoleDefinition[],
  tickets: [
    { id: 'tkt-1', subject: 'Siparişim gelmedi', customerName: 'Ayşe Yılmaz', customerEmail: 'ayse@mail.com', category: 'Kargo', priority: 'high', status: 'open', messages: 3, createdAt: iso(3_600_000), updatedAt: iso(1_800_000) },
    { id: 'tkt-2', subject: 'İade süreci hakkında', customerName: 'Mehmet Kaya', customerEmail: 'mehmet@mail.com', category: 'İade', priority: 'medium', status: 'in_progress', assignee: 'Destek-1', messages: 5, createdAt: iso(86_400_000), updatedAt: iso(7_200_000) },
    { id: 'tkt-3', subject: 'Kupon çalışmıyor', customerName: 'Zeynep Demir', customerEmail: 'zeynep@mail.com', category: 'Kampanya', priority: 'low', status: 'resolved', messages: 2, createdAt: iso(172_800_000), updatedAt: iso(100_000_000) },
  ] satisfies SupportTicket[],
  sessions: new Map<string, AdminUser>(),
}

export const DEMO_ADMINS: Record<string, { password: string; user: Omit<AdminUser, 'permissions'> & { role: AdminUser['role'] } }> = {
  'admin@yoreseltadim.com': {
    password: 'admin123',
    user: { id: 'adm-1', email: 'admin@yoreseltadim.com', name: 'Platform Admin', role: 'platform_admin' },
  },
  'destek@yoreseltadim.com': {
    password: 'destek123',
    user: { id: 'adm-2', email: 'destek@yoreseltadim.com', name: 'Destek Ekibi', role: 'support_agent' },
  },
}
