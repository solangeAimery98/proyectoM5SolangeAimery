import type { Product } from "./Product";

// Lo que se usa en pantalla: el producto completo y su cantidad
export interface CartItem {
    product: Product;
    quantity: number;
}

// Lo que se guarda en Firestore: solo el id, así precio y stock son siempre los actuales
export interface SavedCartItem {
    productId: string;
    quantity: number;
}
