import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Package, ShoppingCart, BarChart3, Sparkles } from 'lucide-react'

const NAV = [
  { to: '/seller', end: true, icon: LayoutDashboard, label: 'Özet' },
  { to: '/seller/products', icon: Package, label: 'Ürün' },
  { to: '/seller/orders', icon: ShoppingCart, label: 'Sipariş' },
  { to: '/seller/analytics', icon: BarChart3, label: 'Analiz' },
  { to: '/seller/ai', icon: Sparkles, label: 'AI' },
]

export function SellerMobileNav() {
  return (
    <nav className="seller-mobile-nav" aria-label="Mobil menü">
      {NAV.map(({ to, end, icon: Icon, label }) => (
        <NavLink key={to} to={to} end={end} className={({ isActive }) => `seller-mobile-nav__item ${isActive ? 'seller-mobile-nav__item--active' : ''}`}>
          <Icon size={20} />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
