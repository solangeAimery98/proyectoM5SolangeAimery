import { createContext } from "react";

import type { ProductsContextType } from "./ProductsContext.types";

// undefined: permite que useProducts avise si falta el Provider
export const ProductsContext = createContext<ProductsContextType | undefined>(
    undefined,
);
