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

    useEffect(() => {
        // Evita actualizar el estado si el componente se desmontó
        // antes de que llegue la respuesta (por ejemplo, con StrictMode).
        let ignore = false;

        // La función se define dentro del efecto y solo actualiza el estado
        // después del await, cuando llega la respuesta de Firestore.
        const fetchProducts = async () => {
            try {
                const products = await getProducts();

                if (!ignore) setProducts(products);
            } catch (error) {
                console.error("Error al obtener los productos:", error);

                if (!ignore) setError("Revisá tu conexión a internet y volvé a cargar la página.");
            } finally {
                if (!ignore) setIsLoading(false);
            }
        };

        fetchProducts();

        // Cleanup: se ejecuta cuando el componente se desmonta.
        return () => {
            ignore = true;
        };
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