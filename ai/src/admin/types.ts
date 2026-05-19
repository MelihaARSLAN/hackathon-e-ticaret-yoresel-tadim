export type AdminRole = 'platform_admin' | 'support_agent' | 'fraud_analyst' | 'marketing'

export type Permission =
  | 'dashboard.view'
  | 'orders.read'
  | 'orders.write'
  | 'refunds.read'
  | 'refunds.write'
  | 'sellers.read'
  | 'sellers.approve'
  | 'fraud.read'
  | 'fraud.write'
  | 'users.read'
  | 'users.ban'
  | 'campaigns.read'
  | 'campaigns.write'
  | 'banners.read'
  | 'banners.write'
  | 'roles.read'
  | 'roles.write'
  | 'tickets.read'
  | 'tickets.write'
  | 'analytics.export'

export interface AdminUser {
  id: string
  email: string
  name: string
  role: AdminRole
  permissions: Permission[]
  avatar?: string
}

export type OrderStatus = 'pending' | 'paid' | 'processing' | 'shipped' | 'delivered' | 'cancelled'
export type RefundStatus = 'pending' | 'approved' | 'rejected' | 'processed'
export type SellerStatus = 'pending' | 'approved' | 'rejected' | 'suspended'
export type FraudSeverity = 'low' | 'medium' | 'high' | 'critical'
export type FraudStatus = 'open' | 'investigating' | 'resolved' | 'false_positive'
export type TicketStatus = 'open' | 'in_progress' | 'resolved' | 'closed'
export type TicketPriority = 'low' | 'medium' | 'high' | 'urgent'

export interface AdminOrder {
  id: string
  orderNumber: string
  customerId: string
  customerName: string
  customerEmail: string
  sellerId: string
  sellerName: string
  items: { productId: string; name: string; qty: number; price: number }[]
  total: number
  status: OrderStatus
  paymentMethod: string
  shippingCity: string
  createdAt: string
  updatedAt: string
  fraudScore?: number
}

export interface AdminRefund {
  id: string
  orderId: string
  orderNumber: string
  customerName: string
  amount: number
  reason: string
  status: RefundStatus
  createdAt: string
  processedAt?: string
}

export interface AdminSeller {
  id: string
  companyName: string
  contactName: string
  email: string
  taxId: string
  region: string
  productCount: number
  status: SellerStatus
  submittedAt: string
  reviewedAt?: string
}

export interface FraudAlert {
  id: string
  orderId: string
  orderNumber: string
  type: string
  severity: FraudSeverity
  status: FraudStatus
  score: number
  description: string
  createdAt: string
}

export interface PlatformUser {
  id: string
  name: string
  email: string
  ordersCount: number
  totalSpent: number
  banned: boolean
  banReason?: string
  createdAt: string
  lastLoginAt: string
}

export interface Campaign {
  id: string
  name: string
  code: string
  discountPercent: number
  minOrder: number
  startsAt: string
  endsAt: string
  active: boolean
  usageCount: number
}

export interface Banner {
  id: string
  title: string
  subtitle: string
  imageUrl: string
  link: string
  position: 'hero' | 'sidebar' | 'footer'
  active: boolean
  sortOrder: number
}

export interface RoleDefinition {
  id: string
  code: AdminRole
  name: string
  description: string
  permissions: Permission[]
}

export interface SupportTicket {
  id: string
  subject: string
  customerName: string
  customerEmail: string
  category: string
  priority: TicketPriority
  status: TicketStatus
  assignee?: string
  messages: number
  createdAt: string
  updatedAt: string
}

export interface DashboardAnalytics {
  revenueToday: number
  revenueWeek: number
  revenueMonth: number
  ordersToday: number
  ordersWeek: number
  avgOrderValue: number
  conversionRate: number
  activeUsers: number
  pendingRefunds: number
  pendingSellers: number
  openFraudAlerts: number
  openTickets: number
  revenueChart: { date: string; revenue: number; orders: number }[]
  categoryChart: { name: string; value: number }[]
  topProducts: { id: string; name: string; sales: number; revenue: number }[]
}

export interface LiveSaleEvent {
  id: string
  orderNumber: string
  customerName: string
  total: number
  city: string
  at: string
}
