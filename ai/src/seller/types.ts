export interface SellerUser {
  id: string
  sellerId: string
  email: string
  name: string
  storeName: string
  commissionRate: number
}

export interface SellerProduct {
  id: string
  sellerId: string
  name: string
  slug: string
  category: string
  price: number
  compareAtPrice?: number
  stock: number
  sku: string
  status: 'active' | 'draft' | 'archived'
  imageUrl: string
  description: string
  variants: SellerVariant[]
  createdAt: string
  updatedAt: string
}

export interface SellerVariant {
  id: string
  productId: string
  name: string
  sku: string
  price: number
  stock: number
  attributes: Record<string, string>
}

export interface SellerOrder {
  id: string
  orderNumber: string
  customerName: string
  items: { productId: string; name: string; variantName?: string; qty: number; price: number }[]
  total: number
  commission: number
  netRevenue: number
  status: 'new' | 'preparing' | 'shipped' | 'delivered' | 'cancelled'
  shipping: SellerShipping
  createdAt: string
}

export interface SellerShipping {
  carrier: string
  trackingNumber: string
  status: 'pending' | 'picked_up' | 'in_transit' | 'delivered'
  shippedAt?: string
}

export interface SellerCampaign {
  id: string
  name: string
  discountPercent: number
  startsAt: string
  endsAt: string
  active: boolean
  productIds: string[]
}

export interface SellerCoupon {
  id: string
  code: string
  discountPercent: number
  minOrder: number
  usageLimit: number
  usedCount: number
  active: boolean
  expiresAt: string
}

export interface SellerDashboard {
  revenueToday: number
  revenueWeek: number
  revenueMonth: number
  ordersToday: number
  ordersWeek: number
  lowStockCount: number
  pendingShipments: number
  commissionMonth: number
  netRevenueMonth: number
  revenueChart: { date: string; revenue: number; orders: number }[]
  liveSales: { id: string; orderNumber: string; total: number; at: string }[]
  topProducts: { id: string; name: string; sales: number; revenue: number }[]
}

export interface CommissionReport {
  period: string
  grossRevenue: number
  commissionRate: number
  commissionAmount: number
  netPayout: number
  orderCount: number
}

export interface AiSuggestion {
  id: string
  type: 'pricing' | 'stock' | 'campaign' | 'product'
  title: string
  description: string
  impact: 'high' | 'medium' | 'low'
  action?: string
}
