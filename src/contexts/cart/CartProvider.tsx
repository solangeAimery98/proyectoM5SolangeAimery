import { useEffect, useMemo, useReducer, useState, type ReactNode } from "react";

import { useAuth } from "../../hooks/useAuth";
import { getCart, saveCart } from "../../services/cart.service";
import { CartContext } from "./CartContext";
import type { CartContextType } from "./CartContext.types";
import { cartReducer } from "./cartReducer";

interface CartProviderProps {
    children: ReactNode;
}

export const CartProvider = ({ children }: CartProviderProps) => {
    const { user } = useAuth();
    const uid = user?.uid; // undefined: nadie inició sesión

    const [cart, dispatch] = useReducer(cartReducer, []);
    const [loadedUid, setLoadedUid] = useState<string | null>(null); // de quién es el carrito leído
    const [error, setError] = useState("");
    const [attempt, setAttempt] = useState(0); // número de intento

    // Leer: cuando entra un usuario, trae su carrito
    useEffect(() => {
        if (!uid) return;

        let ignore = false;

        const loadCart = async () => {
            try {
                const items = await getCart(uid);

                if (!ignore) {
                    dispatch({ type: "load", payload: items });
                    setLoadedUid(uid);
                }
            } catch (error) {
                console.error("Error al leer el carrito:", error);

                if (!ignore) setError("No pudimos cargar tu carrito. Volvé a intentar.");
            }
        };

        loadCart();

        // Limpieza: si cambia el usuario, este carrito ya no vale
        return () => {
            ignore = true;
            setLoadedUid(null);
            setError("");
        };
    }, [uid, attempt]);

    // Guardar: cuando cambia la lista
    useEffect(() => {
        // Todavía no se leyó el carrito de este usuario: guardar ahora lo pisaría
        if (!uid || loadedUid !== uid) return;

        saveCart(uid, cart).catch((error) => {
            console.error("Error al guardar el carrito:", error);
            setError("No pudimos guardar tu carrito. Volvé a intentar.");
        });
    }, [uid, loadedUid, cart]);

    const value = useMemo<CartContextType>(() => {
        const isLoaded = uid !== undefined && loadedUid === uid;
        const items = isLoaded ? cart : []; // nunca se muestra el carrito de otra persona

        return {
            items,
            total: items.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
            count: items.reduce((sum, item) => sum + item.quantity, 0),
            isLoading: uid !== undefined && !isLoaded && !error,
            error,
            refetch: () => setAttempt((currentAttempt) => currentAttempt + 1),
            addToCart: (product) => dispatch({ type: "add", payload: product }),
            removeFromCart: (id) => dispatch({ type: "remove", payload: id }),
            updateQuantity: (id, quantity) =>
                dispatch({ type: "updateQuantity", payload: { id, quantity } }),
            clearCart: () => dispatch({ type: "clear" }),
        };
    }, [uid, loadedUid, cart, error]);

    return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};
