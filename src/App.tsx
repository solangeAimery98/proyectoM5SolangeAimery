import { Routes, Route } from "react-router";

import { GuestRoute } from "./components/auth/GuestRoute";
import { ProtectedRoute } from "./components/auth/ProtectedRoute";

import { MainLayout } from "./layouts/MainLayout";
import { AdminLayout } from "./layouts/AdminLayout";

import { HomePage } from "./pages/home/HomePage";
import { CheckoutPage } from "./pages/cart/CheckoutPage";
import { ProductDetailPage } from "./pages/products/ProductDetailPage";
import { CartPage } from "./pages/cart/CartPage";
import { LoginPage } from "./pages/auth/LoginPage";
import { RegisterPage } from "./pages/auth/RegisterPage";
import { OrdersPage } from "./pages/orders/OrdersPage";
import { OrderDetailPage } from "./pages/orders/OrderDetailPage";
import { NotFoundPage } from "./pages/errors/NotFoundPage";

import { AdminDashboardPage } from "./pages/admin/AdminDashboardPage";
import { AdminProductFormPage } from "./pages/admin/AdminProductFormPage";
import { AdminProductsPage } from "./pages/admin/AdminProductsPage";
import { AdminOrdersPage } from "./pages/admin/AdminOrdersPage";

/* App: contiene el mapa de rutas de la aplicación */

function App() {
  return (
    <Routes>
      {/* ===== TIENDA (cliente) ===== */}
      {/* Ruta de layout (sin path): envuelve a sus hijas con Navbar + Outlet */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />

        {/* :id es un parámetro dinámico que la página lee con useParams */}
        <Route path="/products/:id" element={<ProductDetailPage />} />
        <Route path="/cart" element={<CartPage />} />

        {/* Solo visitantes: con sesión iniciada redirige */}
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        {/* Solo con sesión iniciada (cliente o admin) */}
        <Route element={<ProtectedRoute />}>
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/orders/:id" element={<OrderDetailPage />} />
        </Route>

        {/* Comodín: cualquier URL que no coincida con las rutas anteriores */}
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      {/* ===== PANEL ADMIN ===== */}
      {/* Va AFUERA de MainLayout para no heredar la Navbar de la tienda.
          El guardia envuelve al layout: sin rol admin no se dibuja nada del panel. */}
      <Route element={<ProtectedRoute requiredRole="admin" />}>
        <Route path="/admin" element={<AdminLayout />}>
          {/* index: lo que se muestra en /admin exacto */}
          <Route index element={<AdminDashboardPage />} />

          {/* Rutas relativas (sin "/"): products → /admin/products */}
          <Route path="products" element={<AdminProductsPage />} />
          <Route path="products/new" element={<AdminProductFormPage />} />
          <Route path="products/:id/edit" element={<AdminProductFormPage />} />
          <Route path="orders" element={<AdminOrdersPage />} />

          {/* 404 dentro del panel: /admin/lo-que-sea mantiene el layout admin */}
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default App;
