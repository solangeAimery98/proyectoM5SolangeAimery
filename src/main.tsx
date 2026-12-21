import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";

import App from "./App";

import { ThemeProvider } from "./contexts/ThemeProvider";
import { AuthProvider } from "./contexts/auth/AuthProvider";
import { ProductsProvider } from "./contexts/products/ProductsProvider";

import "./styles/globals.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {/* BrowserRouter va por fuera de los providers para que todos puedan usar la navegación */}
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <ProductsProvider>
            <App />
          </ProductsProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>
);
