import { addDoc, collection, serverTimestamp } from "firebase/firestore";

import { db } from "../config/firebase";
import type { CartItem } from "../types/CartItem";
import type { OrderItem, OrderStatus } from "../types/Order";

/* Órdenes en Firestore: un documento por compra, en orders/{id} */

// Crear una orden con los productos del carrito. Devuelve el id que le asigna Firestore
export const createOrder = async (
    uid: string,
    cartItems: CartItem[],
    total: number,
): Promise<string> => {
    // Sin internet, addDoc no falla: queda esperando. Por eso lanzamos el error nosotros
    if (!navigator.onLine) throw new Error("Sin conexión a internet");

    // Se copian nombre y precio: la orden no cambia aunque después cambie el producto
    const items: OrderItem[] = cartItems.map(({ product, quantity }) => ({
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity,
        image: product.image ?? "", // Firestore no acepta undefined
    }));

    const status: OrderStatus = "pending"; // toda orden empieza pendiente

    const orderRef = await addDoc(collection(db, "orders"), {
        userId: uid,
        items,
        total,
        status,
        createdAt: serverTimestamp(), // fecha del servidor, no de la compu del usuario
        updatedAt: serverTimestamp(),
    });

    return orderRef.id;
};
