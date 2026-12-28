import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";

import App from "./App";

import { ThemeProvider } from "./contexts/theme/ThemeProvider";
import { AuthProvider } from "./contexts/auth/AuthProvider";
import { CartProvider } from "./contexts/cart/CartProvider";
import { ProductsProvider } from "./contexts/products/ProductsProvider";

import "./styles/base/globals.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {/* BrowserRouter va por fuera de los providers para que todos puedan usar la navegación */}
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          {/* CartProvider va dentro de AuthProvider porque necesita saber quién es el usuario */}
          <CartProvider>
            <ProductsProvider>
              <App />
            </ProductsProvider>
          </CartProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>
);
