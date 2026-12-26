import {
    addDoc,
    collection,
    doc,
    limit,
    onSnapshot,
    orderBy,
    query,
    serverTimestamp,
    updateDoc,
    where,
    type DocumentSnapshot,
    type Query,
} from "firebase/firestore";

import { db } from "../config/firebase";
import type { CartItem } from "../types/CartItem";
import type { Order, OrderItem, OrderStatus } from "../types/Order";
import type { User } from "../types/User";

/* Órdenes en Firestore: un documento por compra, en orders/{id} */

const ADMIN_ORDERS_LIMIT = 50; // cuántas órdenes ve el admin como máximo

// Convertir un documento de Firestore en una Order
const mapOrder = (snapshot: DocumentSnapshot): Order => {
    const data = snapshot.data();

    return {
        id: snapshot.id,
        ...data,
        createdAt: data?.createdAt?.toDate(), // Firestore guarda fechas como Timestamp
        updatedAt: data?.updatedAt?.toDate(),
    } as Order;
};

// Crear una orden con los productos del carrito. Devuelve el id que le asigna Firestore
export const createOrder = async (
    user: User,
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
        userId: user.uid,
        userEmail: user.email,
        items,
        total,
        status,
        createdAt: serverTimestamp(), // fecha del servidor, no de la compu del usuario
        updatedAt: serverTimestamp(),
    });

    return orderRef.id;
};

// Escuchar una consulta de órdenes (la usan las dos funciones de abajo)
const listenOrders = (
    q: Query,
    onChange: (orders: Order[]) => void,
    onError: (error: Error) => void,
) => {
    return onSnapshot(
        q,
        (snapshot) => {
            // Vacío y desde la memoria local: no hay conexión, no es que no haya órdenes
            if (snapshot.empty && snapshot.metadata.fromCache) {
                onError(new Error("Sin conexión a internet"));
                return;
            }

            onChange(snapshot.docs.map(mapOrder));
        },
        onError,
    );
};

// Escuchar las órdenes de un usuario, de la más nueva a la más vieja.
// Devuelve la función para dejar de escuchar
export const listenUserOrders = (
    uid: string,
    onChange: (orders: Order[]) => void,
    onError: (error: Error) => void,
) => {
    const q = query(
        collection(db, "orders"),
        where("userId", "==", uid),
        orderBy("createdAt", "desc"),
    );

    return listenOrders(q, onChange, onError);
};

// Solo admin: escuchar las últimas órdenes de todos los usuarios.
// status null: todas. Devuelve la función para dejar de escuchar
export const listenAllOrders = (
    status: OrderStatus | null,
    onChange: (orders: Order[]) => void,
    onError: (error: Error) => void,
) => {
    // Lista de filtros: uno si eligió un estado, ninguno si quiere ver todas
    const filters = status ? [where("status", "==", status)] : [];

    const q = query(
        collection(db, "orders"),
        ...filters,
        orderBy("createdAt", "desc"),
        limit(ADMIN_ORDERS_LIMIT),
    );

    return listenOrders(q, onChange, onError);
};

// Solo admin: escuchar las órdenes creadas desde una fecha, para las métricas.
// Sin limit: si faltara alguna, los totales darían mal
export const listenOrdersSince = (
    since: Date,
    onChange: (orders: Order[]) => void,
    onError: (error: Error) => void,
) => {
    const q = query(
        collection(db, "orders"),
        where("createdAt", ">=", since),
        orderBy("createdAt", "desc"),
    );

    return listenOrders(q, onChange, onError);
};

// Escuchar una orden (null si no existe o es de otra persona).
// Devuelve la función para dejar de escuchar
export const listenOrder = (
    id: string,
    onChange: (order: Order | null) => void,
    onError: (error: Error) => void,
) => {
    return onSnapshot(
        doc(db, "orders", id),
        (snapshot) => {
            if (snapshot.exists()) {
                onChange(mapOrder(snapshot));
            } else if (snapshot.metadata.fromCache) {
                onError(new Error("Sin conexión a internet"));
            } else {
                onChange(null);
            }
        },
        (error) => {
            // Las reglas la rechazaron: no contamos si existe
            if (error.code === "permission-denied") onChange(null);
            else onError(error);
        },
    );
};

// Solo admin: cambiar el estado de una orden
export const updateOrderStatus = async (
    id: string,
    status: OrderStatus,
): Promise<void> => {
    // Sin internet, updateDoc no falla: queda esperando. Por eso lanzamos el error nosotros
    if (!navigator.onLine) throw new Error("Sin conexión a internet");

    await updateDoc(doc(db, "orders", id), {
        status,
        updatedAt: serverTimestamp(),
    });
};
