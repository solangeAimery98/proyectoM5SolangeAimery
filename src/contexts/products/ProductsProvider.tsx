import {
    useState,
    useEffect,
    useMemo,
    type ReactNode,
} from "react";

import { ProductsContext } from "./ProductsContext";

import type { CategoryId } from "../../config/categories";
import type { Product } from "../../types/Product";

import {
    getProducts,
    getProductsByCategory,
} from "../../services/products.service";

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
    const [attempt, setAttempt] = useState<number>(0); // número de intento
    const [category, setCategory] = useState<CategoryId | null>(null);
    const [search, setSearch] = useState<string>("");

    useEffect(() => {
        // Evita actualizar el estado si el componente se desmontó
        // antes de que llegue la respuesta (por ejemplo, con StrictMode).
        let ignore = false;

        // La función se define dentro del efecto y solo actualiza el estado
        // después del await, cuando llega la respuesta de Firestore.
        const fetchProducts = async () => {
            try {
                const products = category
                    ? await getProductsByCategory(category)
                    : await getProducts();

                if (!ignore) setProducts(products);
            } catch (error) {
                console.error("Error al obtener los productos:", error);

                if (!ignore) setError("Revisá tu conexión a internet y volvé a intentar.");
            } finally {
                if (!ignore) setIsLoading(false);
            }
        };

        fetchProducts();

        // Cleanup: se ejecuta cuando el componente se desmonta.
        return () => {
            ignore = true;
        };
    }, [attempt, category]); // si cambia alguno, se vuelven a pedir los productos

    const value = useMemo(() => {
        // Elegir una categoría borra la búsqueda
        const changeCategory = (newCategory: CategoryId | null) => {
            setSearch("");

            // Si es la misma, el efecto no se repite y quedaría cargando para siempre
            if (newCategory === category) return;

            setIsLoading(true);
            setError("");
            setCategory(newCategory);
        };

        return {
            products,
            isLoading,
            error,
            refetch: () => {
                setIsLoading(true);
                setError("");
                setAttempt((currentAttempt) => currentAttempt + 1);
            },
            category,
            changeCategory,
            search,
            // Buscar mira toda la tienda: por eso saca la categoría elegida
            changeSearch: (newSearch: string) => {
                changeCategory(null);
                setSearch(newSearch);
            },
        };
    }, [products, isLoading, error, category, search]);

    return (
        <ProductsContext.Provider value={value}>
            {children}
        </ProductsContext.Provider>
    );
};
