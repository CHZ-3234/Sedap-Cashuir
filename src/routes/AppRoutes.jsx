import { Route, Routes } from 'react-router-dom'
import CashierLayout from '@/components/layout/CashierLayout'
import LoginPage from '@/pages/auth/LoginPage'
import CartPage from '@/pages/cart/CartPage'
import HistoryPage from '@/pages/history/HistoryPage'
import NotFoundPage from '@/pages/NotFoundPage'
import OrdersPage from '@/pages/orders/OrdersPage'
import PosPage from '@/pages/pos/PosPage'
import ProfilePage from '@/pages/profile/ProfilePage'
import ProtectedRoute from '@/routes/ProtectedRoute'
import PublicRoute from '@/routes/PublicRoute'

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicRoute />}>
        <Route path="/login" element={<LoginPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<CashierLayout />}>
          <Route index element={<PosPage />} />
          <Route path="orders" element={<OrdersPage />} />
          <Route path="history" element={<HistoryPage />} />
          <Route path="cart" element={<CartPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
