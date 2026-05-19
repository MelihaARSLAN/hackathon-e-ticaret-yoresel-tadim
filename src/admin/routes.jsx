import { Navigate, Route, Routes } from 'react-router-dom'
import { AdminAuthProvider } from './context/AdminAuthContext'
import { AdminLayout } from './layout/AdminLayout'
import { AdminLoginPage } from './pages/AdminLoginPage'
import { DashboardPage } from './pages/DashboardPage'
import { OrdersPage } from './pages/OrdersPage'
import { RefundsPage } from './pages/RefundsPage'
import { SellersPage } from './pages/SellersPage'
import { FraudPage } from './pages/FraudPage'
import { UsersPage } from './pages/UsersPage'
import { CampaignsPage } from './pages/CampaignsPage'
import { BannersPage } from './pages/BannersPage'
import { RolesPage } from './pages/RolesPage'
import { TicketsPage } from './pages/TicketsPage'

export function AdminRoutes() {
  return (
    <AdminAuthProvider>
      <Routes>
        <Route path="login" element={<AdminLoginPage />} />
        <Route element={<AdminLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="orders" element={<OrdersPage />} />
          <Route path="refunds" element={<RefundsPage />} />
          <Route path="sellers" element={<SellersPage />} />
          <Route path="fraud" element={<FraudPage />} />
          <Route path="users" element={<UsersPage />} />
          <Route path="campaigns" element={<CampaignsPage />} />
          <Route path="banners" element={<BannersPage />} />
          <Route path="roles" element={<RolesPage />} />
          <Route path="tickets" element={<TicketsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </AdminAuthProvider>
  )
}
