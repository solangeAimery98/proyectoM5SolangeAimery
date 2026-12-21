import { Routes, Route } from "react-router";

import { MainLayout } from "./layouts/MainLayout";
import { HomePage } from "./pages/HomePage";
import { NotFoundPage } from "./pages/NotFoundPage";

/* App: contiene el mapa de rutas de la aplicación */

function App() {
  return (
    <Routes>
      {/* Ruta de layout (sin path): envuelve a sus hijas con Navbar + Outlet */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />

        {/* Comodín: cualquier URL que no coincida con las rutas anteriores */}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export default App;
