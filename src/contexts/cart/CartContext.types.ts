import type { CartItem } from "../../types/CartItem";
import type { Product } from "../../types/Product";

export interface CartContextType {
    items: CartItem[];
    total: number; // suma de precio × cantidad
    count: number; // unidades en total (numerito del Navbar)
    isLoading: boolean;
    error: string;
    refetch: () => void; // vuelve a leer el carrito (botón "Reintentar")
    addToCart: (product: Product) => void;
    removeFromCart: (id: string) => void;
    updateQuantity: (id: string, quantity: number) => void;
    clearCart: () => void;
}
