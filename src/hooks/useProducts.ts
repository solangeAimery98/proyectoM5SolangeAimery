import { useContext } from "react";

import { ProductsContext } from "../contexts/products/ProductsContext";

export const useProducts = () => {
    const context = useContext(ProductsContext);

    if (context === undefined) {
        throw new Error(
            "useProducts debe utilizarse dentro de ProductsProvider"
        );
    }

    return context;
};