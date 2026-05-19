import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Package,
  Layers,
  Warehouse,
  ShoppingCart,
  Truck,
  BarChart3,
  Receipt,
  Megaphone,
  Ticket,
  Sparkles,
} from 'lucide-react'
import { useSellerAuth } from '../context/SellerAuthContext'

const NAV = [
  { to: '/seller', end: true, icon: LayoutDashboard, label: 'Özet' },
  { to: '/seller/products', icon: Package, label: 'Ürünler' },
  { to: '/seller/variants', icon: Layers, label: 'Varyantlar' },
  { to: '/seller/stock', icon: Warehouse, label: 'Stok' },
  { to: '/seller/orders', icon: ShoppingCart, label: 'Siparişler' },
  { to: '/seller/shipping', icon: Truck, label: 'Kargo' },
  { to: '/seller/analytics', icon: BarChart3, label: 'Analiz' },
  { to: '/seller/commissions', icon: Receipt, label: 'Komisyon' },
  { to: '/seller/campaigns', icon: Megaphone, label: 'Kampanya' },
  { to: '/seller/coupons', icon: Ticket, label: 'Kuponlar' },
  { to: '/seller/ai', icon: Sparkles, label: 'AI Öneriler' },
]

export function SellerSidebar({ onNavigate }) {
  const { user } = useSellerAuth()

  return (
    <aside className="seller-sidebar">
      <div className="seller-sidebar__brand">
        <span className="seller-sidebar__logo">S</span>
        <div>
          <strong>{user?.storeName}</strong>
          <small>Satıcı Paneli</small>
        </div>
      </div>
      <nav className="seller-sidebar__nav">
        {NAV.map(({ to, end, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) => `seller-sidebar__link ${isActive ? 'seller-sidebar__link--active' : ''}`}
          >
            <Icon size={18} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}
