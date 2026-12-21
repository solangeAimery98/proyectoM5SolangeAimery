import { Routes, Route } from "react-router";

import { MainLayout } from "./layouts/MainLayout";
import { HomePage } from "./pages/HomePage";
import { ProductDetailPage } from "./pages/ProductDetailPage";
import { CartPage } from "./pages/CartPage";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { OrdersPage } from "./pages/OrdersPage";
import { OrderDetailPage } from "./pages/OrderDetailPage";
import { NotFoundPage } from "./pages/NotFoundPage";

/* App: contiene el mapa de rutas de la aplicación */

function App() {
  return (
    <Routes>
      {/* Ruta de layout (sin path): envuelve a sus hijas con Navbar + Outlet */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />

        {/* :id es un parámetro dinámico que la página lee con useParams */}
        <Route path="/products/:id" element={<ProductDetailPage />} />
        <Route path="/cart" element={<CartPage />} />

        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route path="/orders" element={<OrdersPage />} />
        <Route path="/orders/:id" element={<OrderDetailPage />} />

        {/* Comodín: cualquier URL que no coincida con las rutas anteriores */}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export default App;
