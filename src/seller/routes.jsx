import { Navigate, Route, Routes } from 'react-router-dom'
import { SellerAuthProvider } from './context/SellerAuthContext'
import { SellerLayout } from './layout/SellerLayout'
import { SellerLoginPage } from './pages/SellerLoginPage'
import { DashboardPage } from './pages/DashboardPage'
import { ProductsPage } from './pages/ProductsPage'
import { VariantsPage } from './pages/VariantsPage'
import { StockPage } from './pages/StockPage'
import { OrdersPage } from './pages/OrdersPage'
import { ShippingPage } from './pages/ShippingPage'
import { AnalyticsPage } from './pages/AnalyticsPage'
import { CommissionsPage } from './pages/CommissionsPage'
import { CampaignsPage } from './pages/CampaignsPage'
import { CouponsPage } from './pages/CouponsPage'
import { AiPage } from './pages/AiPage'

export function SellerRoutes() {
  return (
    <SellerAuthProvider>
      <Routes>
        <Route path="login" element={<SellerLoginPage />} />
        <Route element={<SellerLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="products" element={<ProductsPage />} />
          <Route path="variants" element={<VariantsPage />} />
          <Route path="stock" element={<StockPage />} />
          <Route path="orders" element={<OrdersPage />} />
          <Route path="shipping" element={<ShippingPage />} />
          <Route path="analytics" element={<AnalyticsPage />} />
          <Route path="commissions" element={<CommissionsPage />} />
          <Route path="campaigns" element={<CampaignsPage />} />
          <Route path="coupons" element={<CouponsPage />} />
          <Route path="ai" element={<AiPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/seller" replace />} />
      </Routes>
    </SellerAuthProvider>
  )
}
