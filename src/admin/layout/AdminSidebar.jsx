import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  ShoppingCart,
  RotateCcw,
  Store,
  ShieldAlert,
  Users,
  Megaphone,
  Image,
  KeyRound,
  Headphones,
} from 'lucide-react'
import { useAdminAuth } from '../context/AdminAuthContext'

const NAV = [
  { to: '/admin', end: true, icon: LayoutDashboard, label: 'Dashboard', perm: 'dashboard.view' },
  { to: '/admin/orders', icon: ShoppingCart, label: 'Siparişler', perm: 'orders.read' },
  { to: '/admin/refunds', icon: RotateCcw, label: 'İadeler', perm: 'refunds.read' },
  { to: '/admin/sellers', icon: Store, label: 'Satıcılar', perm: 'sellers.read' },
  { to: '/admin/fraud', icon: ShieldAlert, label: 'Fraud', perm: 'fraud.read' },
  { to: '/admin/users', icon: Users, label: 'Kullanıcılar', perm: 'users.read' },
  { to: '/admin/campaigns', icon: Megaphone, label: 'Kampanyalar', perm: 'campaigns.read' },
  { to: '/admin/banners', icon: Image, label: 'Bannerlar', perm: 'banners.read' },
  { to: '/admin/roles', icon: KeyRound, label: 'Roller', perm: 'roles.read' },
  { to: '/admin/tickets', icon: Headphones, label: 'Destek', perm: 'tickets.read' },
]

export function AdminSidebar() {
  const { user, hasPermission } = useAdminAuth()

  return (
    <aside className="admin-sidebar">
      <div className="admin-sidebar__brand">
        <span className="admin-sidebar__logo">YT</span>
        <div>
          <strong>Yöresel Admin</strong>
          <small>Enterprise Panel</small>
        </div>
      </div>
      <nav className="admin-sidebar__nav">
        {NAV.filter((item) => hasPermission(item.perm)).map(({ to, end, icon: Icon, label }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => `admin-sidebar__link ${isActive ? 'admin-sidebar__link--active' : ''}`}>
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="admin-sidebar__user">
        <span className="admin-sidebar__avatar">{user?.name?.[0] ?? 'A'}</span>
        <div>
          <strong>{user?.name}</strong>
          <small>{user?.role}</small>
        </div>
      </div>
    </aside>
  )
}
