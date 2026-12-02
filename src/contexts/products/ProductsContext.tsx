import { createContext } from "react";

import type { ProductsContextType } from "./ProductsContext.types";

/* Context */

export const ProductsContext = createContext<ProductsContextType>({
    products: [],
    isLoading: true,
    error: "",
});