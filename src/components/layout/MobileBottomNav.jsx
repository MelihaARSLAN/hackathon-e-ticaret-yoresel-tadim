import { NavLink } from 'react-router-dom'
import { Home, LayoutGrid, Search, ShoppingBag, UserRound } from 'lucide-react'
import { useCart } from '../../context/CartContext'
import { useUi } from '../../context/UiContext'

const links = [
  { to: '/', icon: Home, label: 'Ana Sayfa', end: true },
  { to: '/urunler', icon: LayoutGrid, label: 'Ürünler' },
  { to: '/urunler', icon: Search, label: 'Ara', action: 'search' },
  { to: '/odeme', icon: ShoppingBag, label: 'Sepet', badge: true },
  { to: '/urunler', icon: UserRound, label: 'Hesap' },
]

export function MobileBottomNav() {
  const { itemCount } = useCart()
  const { openCart, toggleMobileNav } = useUi()

  return (
    <nav className="mobile-bottom-nav" aria-label="Mobil alt menü">
      {links.map(({ to, icon: Icon, label, end, badge, action }) => (
        <NavLink
          key={label}
          to={to}
          end={end}
          className={({ isActive }) =>
            `mobile-bottom-nav__item ${isActive ? 'is-active' : ''}`
          }
          onClick={(e) => {
            if (action === 'search') {
              e.preventDefault()
              toggleMobileNav()
            }
            if (label === 'Sepet') {
              e.preventDefault()
              openCart()
            }
          }}
        >
          <span className="mobile-bottom-nav__icon-wrap">
            <Icon size={22} aria-hidden />
            {badge && itemCount > 0 && (
              <span className="mobile-bottom-nav__badge">{itemCount}</span>
            )}
          </span>
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
