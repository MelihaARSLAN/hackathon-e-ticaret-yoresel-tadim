import type {
  AiSuggestion,
  CommissionReport,
  SellerCampaign,
  SellerCoupon,
  SellerOrder,
  SellerProduct,
} from './types.js'

const iso = (ms: number) => new Date(Date.now() - ms).toISOString()
const SELLER_ID = 'sel-1'

function seedProducts(): SellerProduct[] {
  return [
    {
      id: 'sp-1',
      sellerId: SELLER_ID,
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
      createdAt: iso(90 * 86400000),
      updatedAt: iso(3600000),
    },
    {
      id: 'sp-2',
      sellerId: SELLER_ID,
      name: 'Karakovan Balı 250g',
      slug: 'karakovan-250',
      category: 'bal-pekmez',
      price: 295,
      stock: 8,
      sku: 'BAL-KARA-250',
      status: 'active',
      imageUrl: 'https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?w=400',
      description: 'Karakovan bal',
      variants: [
        { id: 'v-3', productId: 'sp-2', name: '250g', sku: 'BAL-KARA-250', price: 295, stock: 8, attributes: { gramaj: '250g' } },
      ],
      createdAt: iso(60 * 86400000),
      updatedAt: iso(7200000),
    },
    {
      id: 'sp-3',
      sellerId: SELLER_ID,
      name: 'Yayla Süzme Bal 350g',
      slug: 'yayla-suzme-350',
      category: 'bal-pekmez',
      price: 185,
      stock: 0,
      sku: 'BAL-YAYLA-350',
      status: 'draft',
      imageUrl: 'https://images.unsplash.com/photo-1471943311420-646f25ab81eb?w=400',
      description: 'Süzme bal',
      variants: [],
      createdAt: iso(30 * 86400000),
      updatedAt: iso(86400000),
    },
  ]
}

export const sellerStore = {
  sellerId: SELLER_ID,
  commissionRate: 0.12,
  products: seedProducts(),
  orders: [
    {
      id: 'so-1',
      orderNumber: 'YT-S-2401',
      customerName: 'Ayşe Y.',
      items: [{ productId: 'sp-1', name: 'Rize Çiçek Balı 500g', variantName: '500g', qty: 2, price: 420 }],
      total: 840,
      commission: 100.8,
      netRevenue: 739.2,
      status: 'new',
      shipping: { carrier: '', trackingNumber: '', status: 'pending' },
      createdAt: iso(1800000),
    },
    {
      id: 'so-2',
      orderNumber: 'YT-S-2402',
      customerName: 'Mehmet K.',
      items: [{ productId: 'sp-2', name: 'Karakovan Balı', qty: 1, price: 295 }],
      total: 295,
      commission: 35.4,
      netRevenue: 259.6,
      status: 'preparing',
      shipping: { carrier: 'Yurtiçi', trackingNumber: 'YT9847293847', status: 'picked_up', shippedAt: iso(3600000) },
      createdAt: iso(7200000),
    },
    {
      id: 'so-3',
      orderNumber: 'YT-S-2398',
      customerName: 'Zeynep D.',
      items: [{ productId: 'sp-1', name: 'Rize Çiçek Balı', variantName: '1kg', qty: 1, price: 780 }],
      total: 780,
      commission: 93.6,
      netRevenue: 686.4,
      status: 'shipped',
      shipping: { carrier: 'Aras', trackingNumber: 'AR1234567890', status: 'in_transit', shippedAt: iso(86400000) },
      createdAt: iso(172800000),
    },
  ] satisfies SellerOrder[],
  campaigns: [
    { id: 'sc-1', name: 'Bal Haftası', discountPercent: 15, startsAt: '2026-05-01', endsAt: '2026-05-15', active: true, productIds: ['sp-1', 'sp-2'] },
  ] satisfies SellerCampaign[],
  coupons: [
    { id: 'cp-1', code: 'BALCI15', discountPercent: 15, minOrder: 200, usageLimit: 100, usedCount: 34, active: true, expiresAt: '2026-06-30' },
    { id: 'cp-2', code: 'YENI20', discountPercent: 20, minOrder: 150, usageLimit: 50, usedCount: 12, active: true, expiresAt: '2026-12-31' },
  ] satisfies SellerCoupon[],
  sessions: new Map<string, import('./types.js').SellerUser>(),
}

export const DEMO_SELLER = {
  email: 'seller@yoreseltadim.com',
  password: 'seller123',
  user: {
    id: 'usr-sel-1',
    sellerId: SELLER_ID,
    email: 'seller@yoreseltadim.com',
    name: 'Murat Ak',
    storeName: 'Karadeniz Arıcılık',
    commissionRate: 0.12,
  },
}

export function getCommissionReports(): CommissionReport[] {
  return [
    { period: 'Mayıs 2026', grossRevenue: 45200, commissionRate: 0.12, commissionAmount: 5424, netPayout: 39776, orderCount: 128 },
    { period: 'Nisan 2026', grossRevenue: 38900, commissionRate: 0.12, commissionAmount: 4668, netPayout: 34232, orderCount: 112 },
    { period: 'Mart 2026', grossRevenue: 32100, commissionRate: 0.12, commissionAmount: 3852, netPayout: 28248, orderCount: 95 },
  ]
}

export function getAiSuggestions(): AiSuggestion[] {
  return [
    { id: 'ai-1', type: 'stock', title: 'Karakovan stok uyarısı', description: 'Karakovan Balı stoku 8 adet — 2 hafta içinde tükenme riski yüksek.', impact: 'high', action: 'Stok artır' },
    { id: 'ai-2', type: 'pricing', title: 'Fiyat optimizasyonu', description: 'Rize Balı rakiplere göre %8 pahalı; %5 indirim satışı %15 artırabilir.', impact: 'medium', action: 'Fiyatı güncelle' },
    { id: 'ai-3', type: 'campaign', title: 'Hafta sonu kampanyası', description: 'Cumartesi-Pazar bal kategorisinde %10 indirim önerilir.', impact: 'high', action: 'Kampanya oluştur' },
    { id: 'ai-4', type: 'product', title: 'Yeni varyant', description: '1kg Rize Balı en çok satan varyant — stok seviyesini koruyun.', impact: 'low' },
  ]
}
