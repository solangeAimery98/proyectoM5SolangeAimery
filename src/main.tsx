import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import App from "./App";

import { ThemeProvider } from "./contexts/ThemeProvider";
import { ProductsProvider } from "./contexts/products/ProductsProvider";

import "./styles/globals.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider>
      <ProductsProvider>
        <App />
      </ProductsProvider>
    </ThemeProvider>
  </StrictMode>
);