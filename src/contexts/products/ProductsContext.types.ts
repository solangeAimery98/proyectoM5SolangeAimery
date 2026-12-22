import type { CategoryId } from "../../config/categories";
import type { Product } from "../../types/Product";

/* Types */

export interface ProductsContextType {
    products: Product[];
    isLoading: boolean;
    error: string;
    refetch: () => void; // vuelve a pedir los productos (botón "Reintentar")
    category: CategoryId | null; // null: todas las categorías
    changeCategory: (category: CategoryId | null) => void;
}