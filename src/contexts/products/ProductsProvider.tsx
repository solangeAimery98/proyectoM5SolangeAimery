import {
    useState,
    useEffect,
    useMemo,
    type ReactNode,
} from "react";

import { ProductsContext } from "./ProductsContext";

import type { Product } from "../../types/Product";

import { getProducts } from "../../services/products.service";

/* Provider */

interface ProductsProviderProps {
    children: ReactNode;
}

export const ProductsProvider = ({
    children,
}: ProductsProviderProps) => {
    const [products, setProducts] = useState<Product[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>("");

    const fetchProducts = async () => {
        try {
            setIsLoading(true);
            setError("");

            const products = await getProducts();

            setProducts(products);
        } catch (error) {
            console.error("Error al obtener los productos:", error);

            setError("No se pudieron cargar los productos");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    const value = useMemo(
        () => ({
            products,
            isLoading,
            error,
        }),
        [products, isLoading, error],
    );

    return (
        <ProductsContext.Provider value={value}>
            {children}
        </ProductsContext.Provider>
    );
};