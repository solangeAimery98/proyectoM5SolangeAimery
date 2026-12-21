import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";

import App from "./App";

import { ThemeProvider } from "./contexts/ThemeProvider";
import { ProductsProvider } from "./contexts/products/ProductsProvider";

import "./styles/globals.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {/* BrowserRouter va por fuera de los providers para que todos puedan usar la navegación */}
    <BrowserRouter>
      <ThemeProvider>
        <ProductsProvider>
          <App />
        </ProductsProvider>
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>
);
