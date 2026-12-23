import type { CartItem } from "../../types/CartItem";
import type { Product } from "../../types/Product";

/* Reglas del carrito: recibe la lista actual y una acción, y devuelve la lista nueva.
   Nunca modifica la lista original. */

// Las acciones posibles y los datos que lleva cada una
export type CartAction =
    | { type: "load"; payload: CartItem[] }
    | { type: "add"; payload: Product }
    | { type: "remove"; payload: string } // id del producto
    | { type: "updateQuantity"; payload: { id: string; quantity: number } }
    | { type: "clear" };

export function cartReducer(state: CartItem[], action: CartAction): CartItem[] {
    switch (action.type) {
        // Reemplaza la lista por el carrito guardado en Firestore
        case "load":
            return action.payload;

        case "add": {
            const product = action.payload;
            const currentItem = state.find((item) => item.product.id === product.id);

            // Primera vez que se agrega
            if (!currentItem) {
                return product.stock > 0 ? [...state, { product, quantity: 1 }] : state;
            }

            // Ya se llegó al stock: queda igual
            if (currentItem.quantity >= product.stock) return state;

            // Ya estaba: sube la cantidad
            return state.map((item) =>
                item.product.id === product.id
                    ? { ...item, quantity: item.quantity + 1 }
                    : item,
            );
        }

        case "remove":
            return state.filter((item) => item.product.id !== action.payload);

        case "updateQuantity": {
            const { id, quantity } = action.payload;

            return state.map((item) => {
                const isValid = quantity >= 1 && quantity <= item.product.stock;

                return item.product.id === id && isValid ? { ...item, quantity } : item;
            });
        }

        case "clear":
            return [];
    }
}
