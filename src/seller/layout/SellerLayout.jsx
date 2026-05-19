import { useEffect, useState } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { Menu, LogOut, Bell } from 'lucide-react'
import { SellerSidebar } from './SellerSidebar'
import { SellerMobileNav } from './SellerMobileNav'
import { useSellerAuth } from '../context/SellerAuthContext'
import { getSellerToken } from '../../services/sellerApi'
import { Button } from '../../components/ds/Button'
import { Skeleton } from '../../components/ds/Skeleton'

export function SellerLayout() {
  const { user, loading, logout, refresh } = useSellerAuth()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const hasToken = Boolean(getSellerToken())

  useEffect(() => {
    if (hasToken && !user && !loading) refresh()
  }, [hasToken, user, loading, refresh])

  useEffect(() => {
    document.body.classList.toggle('seller-drawer-open', drawerOpen)
    return () => document.body.classList.remove('seller-drawer-open')
  }, [drawerOpen])

  if (loading || (hasToken && !user)) {
    return (
      <div className="seller-shell seller-shell--loading">
        <Skeleton className="h-screen w-full" />
      </div>
    )
  }

  if (!user) return <Navigate to="/seller/login" replace />

  return (
    <div className="seller-shell">
      {drawerOpen && <button type="button" className="seller-drawer-backdrop" aria-label="Menüyü kapat" onClick={() => setDrawerOpen(false)} />}
      <SellerSidebar onNavigate={() => setDrawerOpen(false)} />
      <div className="seller-main">
        <header className="seller-topbar">
          <Button variant="ghost" size="sm" className="seller-menu-btn" onClick={() => setDrawerOpen(true)} aria-label="Menü">
            <Menu size={22} />
          </Button>
          <h1 className="seller-topbar__title">{user.storeName}</h1>
          <div className="seller-topbar__actions">
            <button type="button" className="seller-icon-btn" aria-label="Bildirimler">
              <Bell size={20} />
            </button>
            <Button variant="outline" size="sm" leftIcon={LogOut} onClick={logout} className="seller-logout-btn">
              Çıkış
            </Button>
          </div>
        </header>
        <main className="seller-content">
          <Outlet />
        </main>
      </div>
      <SellerMobileNav />
    </div>
  )
}
