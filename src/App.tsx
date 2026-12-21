import { Routes, Route } from "react-router";

import { Navbar } from "./components/Navbar";
import { HomePage } from "./pages/HomePage";
import { NotFoundPage } from "./pages/NotFoundPage";

/* App: contiene el mapa de rutas de la aplicación */

function App() {
  return (
    <>
      {/* Provisorio: en el paso C3 la Navbar pasa a MainLayout */}
      <Navbar />

      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />

          {/* Comodín: cualquier URL que no coincida con las rutas anteriores */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
    </>
  );
}

export default App;
