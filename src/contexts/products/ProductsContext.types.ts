import type { Product } from "../../types/Product";

/* Types */

export interface ProductsContextType {
    products: Product[];
    isLoading: boolean;
    error: string;
}