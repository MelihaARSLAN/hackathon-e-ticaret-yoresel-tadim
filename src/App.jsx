import { Navigate, Route, Routes } from 'react-router-dom'
import { ToastProvider } from './context/ToastContext'
import { UiProvider } from './context/UiContext'
import { CartProvider } from './context/CartContext'
import { FavoritesProvider } from './context/FavoritesContext'
import { Layout } from './components/Layout'
import { ToastStack } from './components/ToastStack'
import { HomePage } from './pages/HomePage'
import { ProductsPage } from './pages/ProductsPage'
import { ProductDetailPage } from './pages/ProductDetailPage'
import { CheckoutPage } from './pages/CheckoutPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { DesignSystemPage } from './pages/DesignSystemPage'
import { AdminRoutes } from './admin/routes'
import { SellerRoutes } from './seller/routes'

export default function App() {
  return (
    <ToastProvider>
      <UiProvider>
        <CartProvider>
          <FavoritesProvider>
            <ToastStack />
            <Routes>
              <Route element={<Layout />}>
                <Route index element={<HomePage />} />
                <Route path="urunler" element={<ProductsPage />} />
                <Route path="urunler/:slug" element={<ProductDetailPage />} />
                <Route path="odeme" element={<CheckoutPage />} />
                <Route path="design-system" element={<DesignSystemPage />} />
              </Route>
              <Route path="admin/*" element={<AdminRoutes />} />
              <Route path="seller/*" element={<SellerRoutes />} />
              <Route path="404" element={<NotFoundPage />} />
              <Route path="*" element={<Navigate to="/404" replace />} />
            </Routes>
          </FavoritesProvider>
        </CartProvider>
      </UiProvider>
    </ToastProvider>
  )
}
