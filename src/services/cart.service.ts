import { doc, getDoc, setDoc } from "firebase/firestore";

import { db } from "../config/firebase";
import type { CartItem, SavedCartItem } from "../types/CartItem";
import { getProductById } from "./products.service";

/* Carrito en Firestore: un documento por usuario, en carts/{uid} */

// Guardar el carrito (reemplaza al anterior)
export const saveCart = async (uid: string, items: CartItem[]): Promise<void> => {
    const savedItems: SavedCartItem[] = items.map((item) => ({
        productId: item.product.id,
        quantity: item.quantity,
    }));

    await setDoc(doc(db, "carts", uid), { items: savedItems });
};

// Leer el carrito y completar cada id con su producto actual
export const getCart = async (uid: string): Promise<CartItem[]> => {
    const snapshot = await getDoc(doc(db, "carts", uid));

    if (!snapshot.exists()) return []; // todavía no guardó ningún carrito

    const savedItems = snapshot.data().items as SavedCartItem[];

    // Se piden todos los productos juntos y se espera a que lleguen todos
    const items = await Promise.all(
        savedItems.map(async ({ productId, quantity }) => {
            const product = await getProductById(productId);

            if (!product || product.stock === 0) return null; // ya no se puede comprar

            // Si el stock bajó, la cantidad se ajusta a lo que queda
            return { product, quantity: Math.min(quantity, product.stock) };
        }),
    );

    return items.filter((item) => item !== null);
};
