import React, { Suspense, lazy, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import CartDrawer from './components/cart/CartDrawer';
import { useAuthStore } from './store/useAuthStore';
import { useCartStore } from './store/useCartStore';

// Lazy-load pages for code splitting
const HomePage = lazy(() => import('./pages/HomePage'));
const ProductListPage = lazy(() => import('./pages/ProductListPage'));
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage'));
const CartPage = lazy(() => import('./pages/CartPage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));
const PaymentResultPage = lazy(() => import('./pages/PaymentResultPage'));
const MyOrdersPage = lazy(() => import('./pages/MyOrdersPage'));
const BlogPage = lazy(() => import('./pages/BlogPage'));
const InfoPage = lazy(() => import('./pages/InfoPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

// Admin pages
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'));
const AdminDashboard = lazy(() => import('./pages/admin/DashboardPage'));
const AdminProducts = lazy(() => import('./pages/admin/ProductsAdminPage'));
const AdminOrders = lazy(() => import('./pages/admin/OrdersAdminPage'));
const AdminUsers = lazy(() => import('./pages/admin/UsersAdminPage'));

// Protected route wrapper
function ProtectedRoute({ children }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

// Admin route wrapper
function AdminRoute({ children }) {
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const hydrating = useAuthStore((s) => s.hydrating);
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (hydrating || !user) return <PageLoader />;
  if (user.role !== 'ADMIN') return <Navigate to="/" replace />;
  return children;
}

// Loading fallback
function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0b0f19]">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-cyan-400 text-sm font-medium">Đang tải...</p>
      </div>
    </div>
  );
}

// Layout wrapper (with Header + Footer + CartDrawer)
function MainLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#0b0f19] text-slate-100 antialiased selection:bg-cyan-500 selection:text-white">
      <Header />
      <main className="flex-1 w-full">{children}</main>
      <CartDrawer />
      <Footer />
    </div>
  );
}

export default function App() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const hydrateUser = useAuthStore((s) => s.hydrateUser);
  const fetchCart = useCartStore((s) => s.fetchCart);

  useEffect(() => {
    if (isAuthenticated) {
      hydrateUser();
      fetchCart();
    }
  }, [isAuthenticated, hydrateUser, fetchCart]);

  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* ============ MAIN STOREFRONT ============ */}
        <Route
          path="/"
          element={
            <MainLayout>
              <HomePage />
            </MainLayout>
          }
        />
        <Route
          path="/products"
          element={
            <MainLayout>
              <ProductListPage />
            </MainLayout>
          }
        />
        <Route
          path="/products/:slug"
          element={
            <MainLayout>
              <ProductDetailPage />
            </MainLayout>
          }
        />
        <Route
          path="/cart"
          element={
            <MainLayout>
              <CartPage />
            </MainLayout>
          }
        />
        <Route
          path="/checkout"
          element={
            <MainLayout>
              <ProtectedRoute>
                <CheckoutPage />
              </ProtectedRoute>
            </MainLayout>
          }
        />
        <Route
          path="/payment-result"
          element={
            <MainLayout>
              <PaymentResultPage />
            </MainLayout>
          }
        />
        <Route
          path="/my-orders"
          element={
            <MainLayout>
              <ProtectedRoute>
                <MyOrdersPage />
              </ProtectedRoute>
            </MainLayout>
          }
        />
        <Route
          path="/blog"
          element={
            <MainLayout>
              <BlogPage />
            </MainLayout>
          }
        />
        <Route
          path="/blog/:slug"
          element={
            <MainLayout>
              <BlogPage />
            </MainLayout>
          }
        />
        <Route
          path="/info"
          element={
            <MainLayout>
              <InfoPage />
            </MainLayout>
          }
        />
        <Route
          path="/info/:slug"
          element={
            <MainLayout>
              <InfoPage />
            </MainLayout>
          }
        />

        {/* ============ AUTH ============ */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* ============ ADMIN DASHBOARD ============ */}
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminLayout />
            </AdminRoute>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="users" element={<AdminUsers />} />
        </Route>

        {/* ============ 404 ============ */}
        <Route
          path="*"
          element={
            <MainLayout>
              <NotFoundPage />
            </MainLayout>
          }
        />
      </Routes>
    </Suspense>
  );
}
