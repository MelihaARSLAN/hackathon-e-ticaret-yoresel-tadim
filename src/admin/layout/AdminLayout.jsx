import { useEffect } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { LogOut, ExternalLink } from 'lucide-react'
import { AdminSidebar } from './AdminSidebar'
import { useAdminAuth } from '../context/AdminAuthContext'
import { getAdminToken } from '../../services/adminApi'
import { Button } from '../../components/ds/Button'
import { Skeleton } from '../../components/ds/Skeleton'

export function AdminLayout() {
  const { user, loading, logout, refresh } = useAdminAuth()
  const hasToken = Boolean(getAdminToken())

  useEffect(() => {
    if (hasToken && !user && !loading) refresh()
  }, [hasToken, user, loading, refresh])

  if (loading || (hasToken && !user)) {
    return (
      <div className="admin-shell admin-shell--loading">
        <Skeleton className="h-screen w-64" />
        <Skeleton className="flex-1 h-screen" />
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/admin/login" replace />
  }

  return (
    <div className="admin-shell">
      <AdminSidebar />
      <div className="admin-main">
        <header className="admin-topbar">
          <div />
          <div className="admin-topbar__actions">
            <Button variant="ghost" size="sm" leftIcon={ExternalLink} onClick={() => window.open('/', '_blank')}>
              Mağaza
            </Button>
            <Button variant="outline" size="sm" leftIcon={LogOut} onClick={logout}>
              Çıkış
            </Button>
          </div>
        </header>
        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
